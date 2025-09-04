package com.kgh.exercisemanagement.mappers;

import com.kgh.exercisemanagement.entities.MealLogEntity;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDate;

@Mapper
public interface MealLogMapper {
    int insert(@Param("meal") MealLogEntity meal);

    int deleteByAtAndType(@Param(value = "mealAt") LocalDate mealAt, @Param(value = "mealType") String mealType);

    MealLogEntity[] selectAll(@Param(value = "id") String id, @Param(value = "mealAt") LocalDate mealAt, @Param(value = "mealType") String mealType);

    int update(@Param(value = "meal") MealLogEntity meal);

    int selectMealCountIdAndAtAndType(@Param(value = "id") String id, @Param(value = "mealAt") LocalDate mealAt, @Param(value = "mealType") String mealType);

    MealLogEntity selectRecentMeal(@Param(value = "id") String id);
}
