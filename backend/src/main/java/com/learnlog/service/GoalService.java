package com.learnlog.service;

import com.learnlog.dto.GoalRequest;
import com.learnlog.dto.GoalResponse;
import com.learnlog.entity.Goal;
import com.learnlog.entity.StudySession;
import com.learnlog.entity.User;
import com.learnlog.enums.GoalTargetType;
import com.learnlog.exception.CustomException;
import com.learnlog.repository.GoalRepository;
import com.learnlog.repository.StudySessionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class GoalService {

    private final GoalRepository goalRepository;
    private final StudySessionRepository studySessionRepository;
    private final UserService userService;

    public GoalService(GoalRepository goalRepository, StudySessionRepository studySessionRepository, UserService userService) {
        this.goalRepository = goalRepository;
        this.studySessionRepository = studySessionRepository;
        this.userService = userService;
    }

    public List<GoalResponse> getMyGoals() {
        User user = userService.getCurrentUserEntity();
        List<Goal> goals = goalRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        
        // Dynamically compute progress and update achievement status for each goal
        return goals.stream()
                .map(this::evaluateAndMapGoal)
                .collect(Collectors.toList());
    }

    @Transactional
    public GoalResponse createGoal(GoalRequest request) {
        User user = userService.getCurrentUserEntity();
        LocalDate weekStart = request.getWeekStart() != null ? request.getWeekStart() :
                LocalDate.now().with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));

        // Ensure only one goal per target type per week
        List<Goal> existingGoals = goalRepository.findByUserIdAndWeekStart(user.getId(), weekStart);
        boolean hasSameType = existingGoals.stream().anyMatch(g -> g.getTargetType() == request.getTargetType());
        if (hasSameType) {
            throw new CustomException("A goal for this target type is already defined for this week", HttpStatus.BAD_REQUEST);
        }

        // Calculate streak based on previous week's goal of same type
        int initialStreak = 0;
        LocalDate previousWeekStart = weekStart.minusWeeks(1);
        Optional<Goal> previousGoal = goalRepository.findByUserIdAndWeekStart(user.getId(), previousWeekStart)
                .stream()
                .filter(g -> g.getTargetType() == request.getTargetType())
                .findFirst();
        if (previousGoal.isPresent() && previousGoal.get().isAchieved()) {
            initialStreak = previousGoal.get().getStreakCount();
        }

        Goal goal = Goal.builder()
                .user(user)
                .title(request.getTitle())
                .targetType(request.getTargetType())
                .targetValue(request.getTargetValue())
                .weekStart(weekStart)
                .isAchieved(false)
                .streakCount(initialStreak)
                .build();

        Goal saved = goalRepository.save(goal);
        return evaluateAndMapGoal(saved);
    }

    @Transactional
    public GoalResponse updateGoal(UUID goalId, GoalRequest request) {
        User user = userService.getCurrentUserEntity();
        Goal goal = goalRepository.findById(goalId)
                .orElseThrow(() -> new CustomException("Goal not found", HttpStatus.NOT_FOUND));

        if (!goal.getUser().getId().equals(user.getId())) {
            throw new CustomException("Access denied: You do not own this goal", HttpStatus.FORBIDDEN);
        }

        // Check target type conflict for this week if changing target type
        if (goal.getTargetType() != request.getTargetType()) {
            List<Goal> existingGoals = goalRepository.findByUserIdAndWeekStart(user.getId(), goal.getWeekStart());
            boolean hasSameType = existingGoals.stream()
                    .anyMatch(g -> !g.getId().equals(goalId) && g.getTargetType() == request.getTargetType());
            if (hasSameType) {
                throw new CustomException("A goal for this target type is already defined for this week", HttpStatus.BAD_REQUEST);
            }
            goal.setTargetType(request.getTargetType());
        }

        goal.setTitle(request.getTitle());
        goal.setTargetValue(request.getTargetValue());
        if (request.getWeekStart() != null) {
            goal.setWeekStart(request.getWeekStart());
        }

        Goal updated = goalRepository.save(goal);
        return evaluateAndMapGoal(updated);
    }

    @Transactional
    public void deleteGoal(UUID goalId) {
        User user = userService.getCurrentUserEntity();
        Goal goal = goalRepository.findById(goalId)
                .orElseThrow(() -> new CustomException("Goal not found", HttpStatus.NOT_FOUND));

        if (!goal.getUser().getId().equals(user.getId())) {
            throw new CustomException("Access denied: You do not own this goal", HttpStatus.FORBIDDEN);
        }

        goalRepository.delete(goal);
    }

    /**
     * Computes the current progress value for a goal dynamically, updates the isAchieved and streak flags, and maps to Response.
     */
    private GoalResponse evaluateAndMapGoal(Goal goal) {
        LocalDate start = goal.getWeekStart();
        LocalDate end = start.plusDays(6);
        List<StudySession> weeklySessions = studySessionRepository.findByUserIdAndSessionDateBetween(
                goal.getUser().getId(), start, end
        );

        int currentValue = 0;
        if (goal.getTargetType() == GoalTargetType.STUDY_MINUTES) {
            currentValue = weeklySessions.stream().mapToInt(StudySession::getDurationMins).sum();
        } else if (goal.getTargetType() == GoalTargetType.STUDY_SESSIONS) {
            currentValue = weeklySessions.size();
        }

        boolean isCurrentlyAchieved = currentValue >= goal.getTargetValue();
        boolean previousStatus = goal.isAchieved();

        if (isCurrentlyAchieved != previousStatus) {
            goal.setAchieved(isCurrentlyAchieved);
            if (isCurrentlyAchieved) {
                // Fetch previous week's goal streak to increment
                int prevStreak = getPreviousGoalStreak(goal.getUser().getId(), goal.getTargetType(), start);
                goal.setStreakCount(prevStreak + 1);
            } else {
                // Reset streak if goals are no longer met (due to study session modification or target value increase)
                goal.setStreakCount(0);
            }
            goalRepository.save(goal);
        }

        return GoalResponse.builder()
                .id(goal.getId())
                .userId(goal.getUser().getId())
                .title(goal.getTitle())
                .targetType(goal.getTargetType())
                .targetValue(goal.getTargetValue())
                .currentValue(currentValue)
                .weekStart(goal.getWeekStart())
                .isAchieved(goal.isAchieved())
                .streakCount(goal.getStreakCount())
                .createdAt(goal.getCreatedAt())
                .build();
    }

    private int getPreviousGoalStreak(UUID userId, GoalTargetType targetType, LocalDate currentWeekStart) {
        LocalDate previousWeekStart = currentWeekStart.minusWeeks(1);
        return goalRepository.findByUserIdAndWeekStart(userId, previousWeekStart)
                .stream()
                .filter(g -> g.getTargetType() == targetType)
                .findFirst()
                .map(g -> g.isAchieved() ? g.getStreakCount() : 0)
                .orElse(0);
    }
}
