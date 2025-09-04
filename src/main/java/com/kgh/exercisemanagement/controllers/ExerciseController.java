package com.kgh.exercisemanagement.controllers;

import com.kgh.exercisemanagement.entities.ExerciseLogEntity;
import com.kgh.exercisemanagement.entities.ExerciseTypeEntity;
import com.kgh.exercisemanagement.entities.UserEntity;
import com.kgh.exercisemanagement.results.exercise.ExerciseDeleteResult;
import com.kgh.exercisemanagement.results.exercise.ExerciseLogResult;
import com.kgh.exercisemanagement.results.exercise.ExerciseModifyResult;
import com.kgh.exercisemanagement.results.exercise.ExerciseRegisterResult;
import com.kgh.exercisemanagement.services.ExerciseService;
import com.kgh.exercisemanagement.services.UserService;
import jakarta.servlet.http.HttpSession;
import org.json.JSONArray;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Controller
@RequestMapping(value = "/exercise")
public class ExerciseController {
    private final ExerciseService exerciseService;


    @Autowired
    public ExerciseController(ExerciseService exerciseService) {
        this.exerciseService = exerciseService;
    }

    @RequestMapping(value = "/register", method = RequestMethod.GET, produces = MediaType.TEXT_HTML_VALUE)
    public String getRegister(@SessionAttribute(value = "signedUser", required = false) UserEntity signedUser,
                              Model model) {
        if (signedUser == null) {
            return "redirect:/user/login";
        }
        List<ExerciseTypeEntity> types = this.exerciseService.getExerciseType();
        model.addAttribute("types", types);
        return "exercise/register";
    }


    @RequestMapping(value = "/register", method = RequestMethod.POST, produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public String postRegister(@SessionAttribute(value = "signedUser", required = false) UserEntity signedUser,
                               @RequestBody ExerciseLogEntity exercise) {
        JSONObject response = new JSONObject();

        if (signedUser == null || signedUser.isDeleted() || signedUser.isSuspended()) {
            response.put("result", "failure_session_expired");
            response.put("message", "로그인이 만료되었습니다.");
            return response.toString();
        }

        ExerciseRegisterResult result = this.exerciseService.register(signedUser, exercise);
        response.put("result", result.toString().toLowerCase());

        if (result == ExerciseRegisterResult.SUCCESS) {
            JSONObject data = new JSONObject();
            data.put("exerciseAt", exercise.getExerciseAt());
            data.put("exerciseType", exercise.getExerciseType());
            data.put("exerciseName", exercise.getExerciseName());
            data.put("exerciseTime", exercise.getExerciseTime());
            data.put("detail", exercise.getDetail());
            data.put("memo", exercise.getMemo());
            response.put("data", data);
        } else {
            response.put("message", switch (result) {
                case FAILURE_NULL -> "필수 저장필드에 입력값이 없습니다.";
                case FAILURE_INVALID_TYPE -> "입력 형식이 잘못되었습니다.";
                case FAILURE -> "오류가 발생했습니다.";
                default -> "알 수 없는 오류가 발생했습니다.";
            });
        }

        return response.toString();
    }

    @RequestMapping(value = "/log", method = RequestMethod.GET, produces = MediaType.TEXT_HTML_VALUE)
    public String getLog(@SessionAttribute(value = "signedUser", required = false) UserEntity signedUser) {
        if (signedUser == null || signedUser.isDeleted() || signedUser.isSuspended()) {
            return "redirect:/user/login";
        }
        return "exercise/log";
    }

    @RequestMapping(value = "/exercise-logs", method = RequestMethod.GET, produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public String getExerciseLogs(@SessionAttribute(value = "signedUser", required = false) UserEntity user,
                                  @RequestParam(value = "startDate", required = false)
                                  @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
                                  @RequestParam(value = "endDate", required = false)
                                  @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
                                  @RequestParam(value = "range", required = false) String range,
                                  @RequestParam(value = "type", required = false) String type) {
        JSONObject response = new JSONObject();

        if (user == null || user.isDeleted() || user.isSuspended()) {
            response.put("result", "failure_session_expired");
            response.put("message", "로그인이 만료되었거나 권한이 없습니다.");
            return response.toString();
        }

        LocalDateTime start = (startDate != null) ? startDate.atStartOfDay() : null;
        LocalDateTime end = (endDate != null) ? endDate.atTime(LocalTime.MAX) : null;

        List<ExerciseLogEntity> logs = new ArrayList<>();
        ExerciseLogResult result = this.exerciseService.getFilterLogs(user.getId(), start, end, type, range, logs);

        response.put("result", result.toString().toLowerCase());

        if (result == ExerciseLogResult.SUCCESS) {
            JSONArray array = new JSONArray();
            for (ExerciseLogEntity log : logs) {
                JSONObject obj = new JSONObject();
                obj.put("exerciseAt", log.getExerciseAt());
                obj.put("exerciseType", log.getExerciseType());
                obj.put("exerciseName", log.getExerciseName());
                obj.put("exerciseTime", log.getExerciseTime());
                obj.put("detail", log.getDetail());
                obj.put("memo", log.getMemo());
                array.put(obj);
            }
            response.put("logs", array);
        } else {
            response.put("message", switch (result) {
                case FAILURE_SESSION_EXPIRED -> "로그인이 만료되었거나 권한이 없습니다.";
                case FAILURE_INVALID_RANGE -> "시작일은 종료일보다 늦을 수 없습니다.";
                case FAILURE_INVALID_TYPE -> "운동 종류가 유효하지 않습니다.";
                case FAILURE -> "서버에서 데이터를 가져오는 데 실패했습니다.";
                default -> "운동 기록을 조회할 수 없습니다.";
            });
        }

        return response.toString();
    }



    @RequestMapping(value = "/modify", method = RequestMethod.PATCH, produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public String getModify(HttpSession session,
                            @RequestBody(required = false) ExerciseLogEntity exerciseLog) {
        UserEntity signedUser = (UserEntity) session.getAttribute("signedUser");
        ExerciseModifyResult result = this.exerciseService.getModifyLogs(signedUser, exerciseLog);
        JSONObject response = new JSONObject();
        response.put("result", result.toString().toLowerCase());
        return response.toString();
    }

    @RequestMapping(value = "/delete", method = RequestMethod.DELETE, produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public String getDelete(HttpSession session,
                            @RequestBody(required = false) ExerciseLogEntity exerciseLog) {
        UserEntity signedUser = (UserEntity) session.getAttribute("signedUser");
        ExerciseDeleteResult result = this.exerciseService.deleteLog(signedUser, exerciseLog);
        JSONObject response = new JSONObject();
        response.put("result", result.toString().toLowerCase());
        return response.toString();
    }
}

