package com.kgh.exercisemanagement.services;

import com.kgh.exercisemanagement.entities.MealLogEntity;
import com.kgh.exercisemanagement.entities.MealTypeEntity;
import com.kgh.exercisemanagement.mappers.MealLogMapper;
import com.kgh.exercisemanagement.mappers.MealTypeMapper;
import com.kgh.exercisemanagement.results.meal.AddMealResult;
import com.kgh.exercisemanagement.results.meal.DeleteMealResult;
import com.kgh.exercisemanagement.results.meal.UpdateMealResult;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
public class MealService {
    private final MealLogMapper mealLogMapper;
    private final MealTypeMapper mealTypeMapper;

    @Autowired
    public MealService(MealLogMapper mealLogMapper, MealTypeMapper mealTypeMapper) {
        this.mealLogMapper = mealLogMapper;
        this.mealTypeMapper = mealTypeMapper;
    }

    public AddMealResult addMeal(String id, MealLogEntity meal) {
        if (this.mealLogMapper.selectMealCountIdAndAtAndType(id, meal.getMealAt(), meal.getMealType()) > 0) {
            return AddMealResult.FAILURE_DUPLICATE_MEAL;
        }

        meal.setId(id); // 세션에서 받은 id
        meal.setCreatedAt(LocalDateTime.now());

        if (meal.getMealAt().isAfter(LocalDate.now())) {
            return AddMealResult.FAILURE_TIME_ERROR;
        }
        if (meal.getKcal() != null && meal.getKcal() > 10000) {
            return AddMealResult.FAILURE_KCAL_MAX;
        }

        return this.mealLogMapper.insert(meal) > 0 ? AddMealResult.SUCCESS : AddMealResult.FAILURE;
    }

    public DeleteMealResult deleteByAtAndType(LocalDate mealAt, String mealType) {
        return this.mealLogMapper.deleteByAtAndType(mealAt, mealType) > 0 ? DeleteMealResult.SUCCESS : DeleteMealResult.FAILURE;
    }

    public MealLogEntity[] getMealList(String id, LocalDate mealAt, String mealType) {
        return this.mealLogMapper.selectAll(id, mealAt, mealType);
    }

    public MealTypeEntity[] getMealTypeList() {
        return this.mealTypeMapper.selectTypeAll();
    }

    public UpdateMealResult updateMeal(String id, MealLogEntity mealLog) {
        String mealTypeText = switch (mealLog.getMealType()) {
            case "아침" -> "breakfast";
            case "점심" -> "lunch";
            case "저녁" -> "dinner";
            default -> mealLog.getMealType();
        };

        if (mealLog.getKcal() != null && mealLog.getKcal() > 10000) {
            return UpdateMealResult.FAILURE_KCAL_MAX;
        }

        mealLog.setId(id);
        mealLog.setMealType(mealTypeText);
        mealLog.setMealInput(mealLog.getMealInput());
        mealLog.setKcal(mealLog.getKcal());
        mealLog.setModifiedAt(LocalDateTime.now());

        return this.mealLogMapper.update(mealLog) > 0 ? UpdateMealResult.SUCCESS : UpdateMealResult.FAILURE;
    }
}
