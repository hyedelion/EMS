package com.kgh.exercisemanagement.controllers;

import com.kgh.exercisemanagement.entities.UserEntity;
import com.kgh.exercisemanagement.entities.MealLogEntity;
import com.kgh.exercisemanagement.entities.MealTypeEntity;
import com.kgh.exercisemanagement.results.meal.AddMealResult;
import com.kgh.exercisemanagement.results.meal.DeleteMealResult;
import com.kgh.exercisemanagement.results.meal.UpdateMealResult;
import com.kgh.exercisemanagement.services.MealService;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@Controller
@RequestMapping(value = "/meal")
public class MealController {
    private final MealService mealService;

    @Autowired
    public MealController(MealService mealService) {
        this.mealService = mealService;
    }


    @RequestMapping(value = "/info", method = RequestMethod.GET, produces = MediaType.TEXT_HTML_VALUE)
    public String getInfo(@SessionAttribute(value = "signedUser", required = false) UserEntity user) {
        if (user == null || user.isSuspended() || user.isDeleted()) { //로그인 안 돼있으면
            return "redirect:/user/login";
        } else { //로그인 된 상태
            return "meal/info";
        }
    }

    @RequestMapping(value = "/info", method = RequestMethod.POST, produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public String postInfo(@SessionAttribute(value = "signedUser", required = false) UserEntity user,
                           MealLogEntity mealLog) {
        AddMealResult result = this.mealService.addMeal(user.getId(), mealLog);
        JSONObject response = new JSONObject();
        response.put("result", result.toString().toLowerCase());

        return response.toString();
    }

    @RequestMapping(value = "/info", method = RequestMethod.DELETE, produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public String deleteInfo(@RequestParam(value = "mealAt", required = true) LocalDate mealAt,
                             @RequestParam(value = "mealType", required = true) String mealType) {
        DeleteMealResult result = this.mealService.deleteByAtAndType(mealAt, mealType);
        JSONObject response = new JSONObject();
        response.put("result", result.toString().toLowerCase());
        return response.toString();
    }

    @RequestMapping(value = "/list", method = RequestMethod.POST, produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public MealLogEntity[] postMealLog(@SessionAttribute(value = "signedUser", required = false) UserEntity user,
                                       @RequestParam(value = "mealAt", required = false) LocalDate mealAt,
                                       @RequestParam(value = "mealType", required = false) String mealType) {
        return this.mealService.getMealList(user.getId(), mealAt, mealType);
    }

    @RequestMapping(value = "/meal-type", method = RequestMethod.GET, produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public MealTypeEntity[] getMealTypeLog() {
        return this.mealService.getMealTypeList();
    }

    @RequestMapping(value = "/update-meal", method = RequestMethod.PATCH, produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public String patchUpdateMeal(@SessionAttribute(value = "signedUser", required = false) UserEntity user,
                                  MealLogEntity mealLog) {
        UpdateMealResult result = this.mealService.updateMeal(user.getId(), mealLog);
        JSONObject response = new JSONObject();
        response.put("result", result.toString().toLowerCase());
        return response.toString();
    }
}
