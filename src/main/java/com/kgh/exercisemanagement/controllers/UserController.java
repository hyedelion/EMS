package com.kgh.exercisemanagement.controllers;

import com.kgh.exercisemanagement.dto.LogCountDTO;
import com.kgh.exercisemanagement.entities.ExerciseLogEntity;
import com.kgh.exercisemanagement.entities.InbodyEntity;
import com.kgh.exercisemanagement.entities.MealLogEntity;
import com.kgh.exercisemanagement.entities.UserEntity;
import com.kgh.exercisemanagement.results.user.*;
import com.kgh.exercisemanagement.services.UserService;
import jakarta.servlet.http.HttpSession;
import org.json.JSONArray;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;

@Controller
@RequestMapping(value = "/user")
public class UserController {
    private final UserService userService;

    @Autowired
    public UserController(UserService userService) {
        this.userService = userService;
    }

    @RequestMapping(value = "/edit", method = RequestMethod.GET, produces = MediaType.TEXT_HTML_VALUE)
    public String getEdit(@SessionAttribute(value = "signedUser", required = false) UserEntity user) {
        if (user == null || user.isDeleted() || user.isSuspended()) { //로그인 안 돼있으면
            return "redirect:/user/login";
        } else {            //로그인 된 상태
            return "user/edit";
        }
    }

    @RequestMapping(value = "/edit", method = RequestMethod.PATCH, produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public String patchEdit(HttpSession session,
            @SessionAttribute(value = "signedUser", required = false) UserEntity signedUser, UserEntity user) {
        EditResult result = this.userService.edit(signedUser, user);
        if (result == EditResult.SUCCESS) {
            session.setAttribute("signedUser", signedUser);
        }
        JSONObject response = new JSONObject();
        response.put("result", result.toString().toLowerCase());
        return response.toString();
    }

    @RequestMapping(value = "/info", method = RequestMethod.GET, produces = MediaType.TEXT_HTML_VALUE)
    public String getInfo(@SessionAttribute(value = "signedUser", required = false) UserEntity user,
                          Model model) {
        if (user == null || user.isDeleted() || user.isSuspended()) {
            return "redirect:/user/login";
        }
        LogCountDTO logCounts = this.userService.getLogCounts(user.getId());
        model.addAttribute("logCounts", logCounts);

        MealLogEntity recentMealLog = this.userService.getRecentMealLog(user.getId());
        model.addAttribute("recentMealLog", recentMealLog);
        ExerciseLogEntity recentExerciseLog = this.userService.getRecentExerciseLog(user.getId());
        model.addAttribute("recentExerciseLog", recentExerciseLog);
        InbodyEntity recentInbodyLog = this.userService.getRecentInbodyLog(user.getId());
        model.addAttribute("recentInbodyLog", recentInbodyLog);
        return "user/info";
    }

    @RequestMapping(value = "/logout", method = {RequestMethod.GET, RequestMethod.POST}, produces = MediaType.TEXT_HTML_VALUE)
    public String getLogout(HttpSession session) {
        session.setAttribute("signedUser", null);
        return "redirect:/user/login";
    }

    @RequestMapping(value = "/login", method = RequestMethod.GET, produces = MediaType.TEXT_HTML_VALUE)
    public String getLogin(@SessionAttribute(value = "signedUser", required = false) UserEntity user) {
        if (user == null || user.isDeleted() || user.isSuspended()) {
            return "user/login";
        }
        return "redirect:/user/info";
    }

    @RequestMapping(value = "/login", method = RequestMethod.POST, produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public String postLogin(HttpSession session, UserEntity user) {
        LoginResult result = this.userService.login(user);

        if (result == LoginResult.SUCCESS) {
            session.setAttribute("signedUser", user);
        }

        JSONObject response = new JSONObject();
        response.put("result", result.toString().toLowerCase());
        return response.toString();
    }

    @RequestMapping(value = "/register", method = RequestMethod.GET, produces = MediaType.TEXT_HTML_VALUE)
    public String getRegister() {
        return "user/register";
    }

    @RequestMapping(value = "/register", method = RequestMethod.POST, produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public String postRegister(UserEntity user,
                               @RequestParam(value = "isMarketingChecked") boolean isMarketingChecked) {
        RegisterResult result = this.userService.register(user, isMarketingChecked);
        JSONObject response = new JSONObject();
        response.put("result", result.toString().toLowerCase());
        return response.toString();
    }

    @RequestMapping(value = "/address-sido", method = RequestMethod.GET, produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public String getAddressSido(@SessionAttribute(value = "signedUser", required = false) UserEntity user) {
        ArrayList<String> addressSido = this.userService.getAddressSido();
        JSONArray jsonAddressSido = new JSONArray(addressSido);
        JSONObject response = new JSONObject();
        response.put("sidoList", jsonAddressSido.toString());
        if (user != null) {
            response.put("selectValue", user.getAddressSido());
        }
        return response.toString();
    }

    @RequestMapping(value = "/address-gugun", method = RequestMethod.GET, produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public String getAddressGugun(@RequestParam(value = "address_sido") String sido,
                                  @SessionAttribute(value = "signedUser", required = false) UserEntity user) {
        ArrayList<String> addressGugun = this.userService.getAddressGugun(sido);
        JSONArray jsonAddressGugun = new JSONArray(addressGugun);
        JSONObject response = new JSONObject();
        response.put("gugunList", jsonAddressGugun.toString());
        if (user != null) {
            response.put("selectValue", user.getAddressGugun());
        }
        return response.toString();
    }

    @RequestMapping(value = "/recover", method = RequestMethod.GET, produces = MediaType.TEXT_HTML_VALUE)
    public String getRecover() {
        return "user/recover";
    }

    @RequestMapping(value = "/recover-id", method = RequestMethod.POST, produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public String postRecoverId(UserEntity user) {
        RecoverResult result = this.userService.recoverId(user);
        JSONObject response = new JSONObject();
        response.put("result", result.toString().toLowerCase());
        if (result == RecoverResult.SUCCESS
                || result == RecoverResult.FAILURE_SUSPENDED
                || result == RecoverResult.FAILURE_DELETED) {
            response.put("id", user.getId());
        }
        return response.toString();
    }

    @RequestMapping(value = "/recover-password", method = RequestMethod.POST, produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public String postRecoverPassword(UserEntity user) {
        RecoverResult result = this.userService.recoverPassword(user);
        JSONObject response = new JSONObject();
        response.put("result", result.toString().toLowerCase());
        return response.toString();
    }

    @RequestMapping(value = "/delete", method = RequestMethod.GET, produces = MediaType.TEXT_HTML_VALUE)
    public String getDelete(@SessionAttribute(value = "signedUser", required = false) UserEntity user) {
        if (user == null || user.isDeleted() || user.isSuspended()) {
            return "redirect:/user/login";
        }
        return "user/delete";
    }

    @RequestMapping(value = "/delete", method = RequestMethod.DELETE, produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public String deleteIndex(HttpSession session,
                               @SessionAttribute(value = "signedUser", required = false) UserEntity user,
                               @RequestParam(value = "password") String password) {
        if (user == null || user.isDeleted() || user.isSuspended()) {
            return "redirect:/user/login";
        }
        DeleteResult result = this.userService.delete(user, password);
        JSONObject response = new JSONObject();
        response.put("result", result.toString().toLowerCase());
        if (result == DeleteResult.SUCCESS) {
            session.setAttribute("signedUser", null);
        }
        return response.toString();
    }
}
