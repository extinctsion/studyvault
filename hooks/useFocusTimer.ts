import { useState, useEffect, useRef, useCallback } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { studySessionRepository } from '../database/repositories/studySessionRepository';
import { subjectRepository } from '../database/repositories/subjectRepository';
import { streakRepository } from '../database/repositories/streakRepository';

export interface UseFocusTimerOptions {
  onComplete?: () => void;
}

export function useFocusTimer(options?: UseFocusTimerOptions) {
  const [durationMinutes, setDurationMinutes] = useState<number>(25);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('sub-1');
  const [selectedSubjectTitle, setSelectedSubjectTitle] = useState<string>('Physics');
  
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(25 * 60);

  // References for timestamp-based accuracy
  const startTimeRef = useRef<number | null>(null);
  const accumulatedSecondsRef = useRef<number>(0);
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isFinishedRef = useRef<boolean>(false);

  const totalDurationSeconds = durationMinutes * 60;

  // Clear existing interval
  const clearIntervalRef = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  };

  // Recalculate time based on timestamp delta
  const tick = useCallback(() => {
    if (!startTimeRef.current) return;
    
    const now = Date.now();
    const elapsedSeconds = Math.floor((now - startTimeRef.current) / 1000) + accumulatedSecondsRef.current;
    const remaining = totalDurationSeconds - elapsedSeconds;

    if (remaining <= 0) {
      setRemainingSeconds(0);
      clearIntervalRef();
      if (!isFinishedRef.current) {
        isFinishedRef.current = true;
        finishSession(true);
      }
    } else {
      setRemainingSeconds(remaining);
    }
  }, [totalDurationSeconds]);

  // Handle App State change (Backgrounding / Resuming)
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'active' && isRunning && !isPaused) {
        tick();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [isRunning, isPaused, tick]);

  // Timer Tick Effect
  useEffect(() => {
    if (isRunning && !isPaused) {
      timerIntervalRef.current = setInterval(tick, 1000);
    } else {
      clearIntervalRef();
    }

    return () => {
      clearIntervalRef();
    };
  }, [isRunning, isPaused, tick]);

  const selectDuration = (mins: number) => {
    if (isRunning) return;
    setDurationMinutes(mins);
    setRemainingSeconds(mins * 60);
  };

  const startTimer = () => {
    if (isRunning) return;
    isFinishedRef.current = false;
    startTimeRef.current = Date.now();
    accumulatedSecondsRef.current = 0;
    setIsRunning(true);
    setIsPaused(false);
  };

  const pauseTimer = () => {
    if (!isRunning || isPaused) return;
    if (startTimeRef.current) {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      accumulatedSecondsRef.current += elapsed;
    }
    startTimeRef.current = null;
    setIsPaused(true);
    clearIntervalRef();
  };

  const resumeTimer = () => {
    if (!isRunning || !isPaused) return;
    startTimeRef.current = Date.now();
    setIsPaused(false);
  };

  const cancelTimer = () => {
    clearIntervalRef();
    setIsRunning(false);
    setIsPaused(false);
    startTimeRef.current = null;
    accumulatedSecondsRef.current = 0;
    setRemainingSeconds(durationMinutes * 60);
  };

  const finishSession = async (completed: boolean = true) => {
    clearIntervalRef();
    setIsRunning(false);
    setIsPaused(false);

    const elapsedSecs = totalDurationSeconds - remainingSeconds;
    const sessionMins = Math.max(1, Math.round(elapsedSecs / 60));

    const nowIso = new Date().toISOString();
    const startIso = startTimeRef.current
      ? new Date(startTimeRef.current).toISOString()
      : new Date(Date.now() - elapsedSecs * 1000).toISOString();

    if (sessionMins > 0 && selectedSubjectId) {
      try {
        await studySessionRepository.create({
          subjectId: selectedSubjectId,
          durationMinutes: sessionMins,
          startedAt: startIso,
          endedAt: nowIso,
          completed,
        });

        await subjectRepository.addStudyTime(selectedSubjectId, sessionMins);
        await streakRepository.recordActivityToday();
      } catch (err) {
        console.error('Failed to save study session:', err);
      }
    }

    startTimeRef.current = null;
    accumulatedSecondsRef.current = 0;
    setRemainingSeconds(durationMinutes * 60);

    if (completed && options?.onComplete) {
      options.onComplete();
    }
  };

  return {
    durationMinutes,
    selectedSubjectId,
    selectedSubjectTitle,
    setSelectedSubjectId,
    setSelectedSubjectTitle,
    selectDuration,
    isRunning,
    isPaused,
    remainingSeconds,
    startTimer,
    pauseTimer,
    resumeTimer,
    cancelTimer,
    finishSession,
  };
}
