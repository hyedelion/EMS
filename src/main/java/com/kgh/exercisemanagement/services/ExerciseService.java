package com.kgh.exercisemanagement.services;

import com.kgh.exercisemanagement.entities.ExerciseLogEntity;
import com.kgh.exercisemanagement.entities.ExerciseTypeEntity;
import com.kgh.exercisemanagement.entities.UserEntity;
import com.kgh.exercisemanagement.mappers.ExerciseLogMapper;
import com.kgh.exercisemanagement.mappers.ExerciseTypeMapper;
import com.kgh.exercisemanagement.results.exercise.ExerciseDeleteResult;
import com.kgh.exercisemanagement.results.exercise.ExerciseLogResult;
import com.kgh.exercisemanagement.results.exercise.ExerciseRegisterResult;
import com.kgh.exercisemanagement.results.exercise.ExerciseModifyResult;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Set;



@Service
public class ExerciseService {
    private final ExerciseLogMapper exerciseLogMapper;
    private final ExerciseTypeMapper exerciseTypeMapper;

    private static final int MIN_EXERCISE_TIME = 10;
    private static final int MAX_EXERCISE_TIME = 720;
    private static final int MAX_NAME_LENGTH = 20;

    @Autowired
    public ExerciseService(ExerciseLogMapper exerciseLogMapper, ExerciseTypeMapper exerciseTypeMapper) {
        this.exerciseLogMapper = exerciseLogMapper;
        this.exerciseTypeMapper = exerciseTypeMapper;
    }

    private boolean isValidExerciseLog(ExerciseLogEntity log) {
        if (log == null) {
            return false;
        }
        if (log.getExerciseAt() == null) {
            return false;
        }
        if (log.getExerciseType() == null) {
            return false;
        }
        if (!StringUtils.hasText(log.getExerciseName()) || log.getExerciseName().length() > MAX_NAME_LENGTH) {
            return false;
        }
        if (log.getExerciseTime() == null || log.getExerciseTime() < MIN_EXERCISE_TIME || log.getExerciseTime() > MAX_EXERCISE_TIME) {
            return false;
        }
        return true;
    }

    public List<ExerciseTypeEntity> getExerciseType() {
        return exerciseTypeMapper.selectAll();
    }

    public ExerciseRegisterResult register(UserEntity user, ExerciseLogEntity exerciseLog) {
        if (user == null || user.getId() == null || user.getId().isBlank()) {
            return ExerciseRegisterResult.FAILURE_SESSION_EXPIRED;
        }

        if (!isValidExerciseLog(exerciseLog)) {
            return ExerciseRegisterResult.FAILURE_INVALID_TYPE;
        }

        if (exerciseLog.getExerciseAt().isAfter(LocalDateTime.now())) {
            return ExerciseRegisterResult.FAILURE_TIME_ERROR;
        }

        ExerciseLogEntity existing = this.exerciseLogMapper.selectByIdAndExercsieAt(user.getId(), exerciseLog.getExerciseAt());
        if (existing != null) {
            return ExerciseRegisterResult.FAILURE_DUPLICATE;
        }

        exerciseLog.setId(user.getId());
        exerciseLog.setCreatedAt(LocalDateTime.now());
        exerciseLog.setModifiedAt(LocalDateTime.now());

        return this.exerciseLogMapper.insert(exerciseLog) > 0
                ? ExerciseRegisterResult.SUCCESS
                : ExerciseRegisterResult.FAILURE;
    }

    public ExerciseLogResult getFilterLogs(String id,
                                           LocalDateTime start,
                                           LocalDateTime end,
                                           String type,
                                           String range,
                                           List<ExerciseLogEntity> outLogs) {
        if (id == null) {
            return ExerciseLogResult.FAILURE_SESSION_EXPIRED;
        }

        LocalDateTime now = LocalDateTime.now();


        if ("week".equalsIgnoreCase(range)) {
            start = LocalDate.now().minusWeeks(1).atStartOfDay();
            end = LocalDate.now().atTime(LocalTime.MAX);
        } else if ("month".equalsIgnoreCase(range)) {
            start = LocalDate.now().minusMonths(1).atStartOfDay();
            end = LocalDate.now().atTime(LocalTime.MAX);
        } else {

            if (start != null && end != null && start.isAfter(end)) {
                return ExerciseLogResult.FAILURE_INVALID_RANGE;
            }
            if (start != null && end == null) {
                end = now;
            }
            if (start == null && end != null) {
                start = LocalDate.of(2000, 1, 1).atStartOfDay(); // 예전 기준
            }
        }


        if (type != null && !type.isBlank()) {
            Set<String> validTypes = Set.of("cardio", "ball", "fit", "etc");
            if (!validTypes.contains(type)) {
                return ExerciseLogResult.FAILURE_INVALID_TYPE;
            }
        }

        List<ExerciseLogEntity> logs = this.exerciseLogMapper.selectLogsByFilters(id, start, end, type);
        if (logs == null) {
            return ExerciseLogResult.FAILURE;
        }

        outLogs.addAll(logs);
        return ExerciseLogResult.SUCCESS;
    }


    public ExerciseModifyResult getModifyLogs(UserEntity signedUser, ExerciseLogEntity log) {
        if (log == null || signedUser == null) {
            return ExerciseModifyResult.FAILURE_SESSION_EXPIRED;
        }

        log.setId(signedUser.getId());

        if (!isValidExerciseLog(log)) {
            return ExerciseModifyResult.FAILURE_INVALID_INPUT;
        }

        if (signedUser.isDeleted() || signedUser.isSuspended()) {
            return ExerciseModifyResult.FAILURE_UNAUTHORIZED;
        }

        ExerciseLogEntity dbLog = this.exerciseLogMapper.selectByIdAndExercsieAt(log.getId(), log.getExerciseAt());
        if (dbLog == null) {
            return ExerciseModifyResult.FAILURE_NOT_FOUND;
        }

        if (!signedUser.isAdmin() && !signedUser.getId().equals(dbLog.getId())) {
            return ExerciseModifyResult.FAILURE_UNAUTHORIZED;
        }


        dbLog.setExerciseType(log.getExerciseType());
        dbLog.setExerciseName(log.getExerciseName());
        dbLog.setExerciseTime(log.getExerciseTime());
        dbLog.setDetail(log.getDetail());
        dbLog.setMemo(log.getMemo());
        dbLog.setModifiedAt(LocalDateTime.now());

        return this.exerciseLogMapper.update(dbLog) > 0 ? ExerciseModifyResult.SUCCESS : ExerciseModifyResult.FAILURE;
    }

    public ExerciseDeleteResult deleteLog(UserEntity signedUser, ExerciseLogEntity log) {
        if (signedUser == null) {
            return ExerciseDeleteResult.FAILURE_SESSION_EXPIRED;

        }

        if (signedUser.isDeleted() || signedUser.isSuspended()) {
            return ExerciseDeleteResult.FAILURE_UNAUTHORIZED;
        }

        if (log == null || log.getExerciseAt() == null) {
            return ExerciseDeleteResult.FAILURE_INVALID_INPUT;
        }

        log.setId(signedUser.getId());
        ExerciseLogEntity dbLog = this.exerciseLogMapper.selectByIdAndExercsieAt(log.getId(), log.getExerciseAt());
        if (dbLog == null) {
            return ExerciseDeleteResult.FAILURE_ABSENT;
        }

        if (!signedUser.isAdmin() && !signedUser.getId().equals(dbLog.getId())) {
            return ExerciseDeleteResult.FAILURE_UNAUTHORIZED;
        }

        return this.exerciseLogMapper.delete(dbLog) > 0
                ? ExerciseDeleteResult.SUCCESS
                : ExerciseDeleteResult.FAILURE;
    }
}
