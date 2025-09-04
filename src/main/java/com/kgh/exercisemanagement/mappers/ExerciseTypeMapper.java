package com.kgh.exercisemanagement.mappers;

import com.kgh.exercisemanagement.entities.ExerciseTypeEntity;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface ExerciseTypeMapper {
    List<ExerciseTypeEntity> selectAll();
    ExerciseTypeEntity selectByType(String type);
}
