package com.kgh.exercisemanagement.mappers;

import com.kgh.exercisemanagement.entities.MealTypeEntity;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface MealTypeMapper {
    MealTypeEntity[] selectTypeAll();
}
