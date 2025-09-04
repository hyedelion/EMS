package com.kgh.exercisemanagement.mappers;

import com.kgh.exercisemanagement.entities.ExerciseLogEntity;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDateTime;
import java.util.List;

@Mapper
public interface ExerciseLogMapper {

    int insert(@Param(value = "log") ExerciseLogEntity log);
    int update(ExerciseLogEntity log);
    int delete(ExerciseLogEntity log);

    ExerciseLogEntity selectByIdAndExercsieAt(@Param("id") String id, @Param("exerciseAt") LocalDateTime exerciseAt);

    // 전체 다 조회
    List<ExerciseLogEntity> selectById(@Param(value ="id" ) String id);

    List<ExerciseLogEntity> selectLogsByFilters(@Param("id") String id,
                                                @Param("start") LocalDateTime start,
                                                @Param("end") LocalDateTime end,
                                                @Param("type") String type);

    ExerciseLogEntity selectRecentExercise(@Param(value = "id") String id);

}
