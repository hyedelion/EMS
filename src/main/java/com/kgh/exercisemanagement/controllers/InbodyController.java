package com.kgh.exercisemanagement.controllers;

import com.kgh.exercisemanagement.entities.InbodyEntity;
import com.kgh.exercisemanagement.entities.UserEntity;
import com.kgh.exercisemanagement.results.inbody.DeleteResult;
import com.kgh.exercisemanagement.results.inbody.ModifyResult;
import com.kgh.exercisemanagement.results.inbody.RegisterResult;
import com.kgh.exercisemanagement.services.InbodyService;
import com.kgh.exercisemanagement.services.UserService;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.beans.MethodDescriptor;
import java.time.LocalDate;

@Slf4j
@Controller
@RequestMapping(value = "/inbody")
public class InbodyController {
    private final InbodyService inbodyService;

    @Autowired
    public InbodyController(InbodyService inbodyService) {
        this.inbodyService = inbodyService;
    }

    @RequestMapping(value = "/log", method = RequestMethod.DELETE, produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public String deleteLog(@SessionAttribute(value = "signedUser", required = false) UserEntity signedUser,
                            @RequestParam(value = "inbodyAt", required = false) LocalDate inbodyAt) {
        DeleteResult result = this.inbodyService.deleteInbody(signedUser, inbodyAt);
        JSONObject response = new JSONObject();;
        response.put("result", result.name().toLowerCase());
        return response.toString();
    }

    @RequestMapping(value = "/log", method = RequestMethod.GET, produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public InbodyEntity[] getInbodyLog(@SessionAttribute(value = "signedUser", required = false) UserEntity signedUSer) {
        return this.inbodyService.getInbodyLogs(signedUSer);
    }

    @RequestMapping(value = "/log", method = RequestMethod.PATCH, produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public String patchLog(@SessionAttribute(value = "signedUser", required = false) UserEntity signedUser,
                           @RequestParam(value = "originalInbodyAt", required = false) LocalDate originalInbodyAt,
                           InbodyEntity inbody) {
        ModifyResult result = this.inbodyService.modifyInbody(signedUser, originalInbodyAt, inbody);
        JSONObject response = new JSONObject();;
        response.put("result", result.name().toLowerCase());
        return response.toString();
    }

    @RequestMapping(value = "/info", method = RequestMethod.GET, produces = MediaType.TEXT_HTML_VALUE)
    public String getInbody(@SessionAttribute(value = "signedUser", required = false) UserEntity signedUser, Model model) {
        if (signedUser == null || signedUser.isDeleted() || signedUser.isSuspended()) {
            return "redirect:/user/login";
        }
        InbodyEntity latest = this.inbodyService.selectLatestById(signedUser.getId());
        model.addAttribute("inbody", latest);


        return "/inbody/info";
    }

    @RequestMapping(value = "/info", method = RequestMethod.POST, produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public String postInbody(InbodyEntity inbody,@SessionAttribute(value = "signedUser", required = false) UserEntity signedUser) {
        inbody.setUserId(signedUser.getId());
        RegisterResult result = this.inbodyService.registerInbody(inbody, signedUser);
        JSONObject response = new JSONObject();
        response.put("result", result.toString().toLowerCase());

//        if (result == RegisterResult.SUCCESS) {
//            response.put("inbodyAt", inbody.getInbodyAt().toString());
//            response.put("height", inbody.getHeight());
//            response.put("weight", inbody.getWeight());
//            response.put("skeletalMuscleMass", inbody.getSkeletalMuscleMass());
//            response.put("bodyFatMass", inbody.getBodyFatMass());
//        }
        return response.toString();
    }
}
