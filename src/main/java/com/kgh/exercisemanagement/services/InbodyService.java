package com.kgh.exercisemanagement.services;

import com.kgh.exercisemanagement.entities.ExerciseLogEntity;
import com.kgh.exercisemanagement.entities.InbodyEntity;
import com.kgh.exercisemanagement.entities.UserEntity;
import com.kgh.exercisemanagement.mappers.InbodyMapper;
import com.kgh.exercisemanagement.mappers.UserMapper;
import com.kgh.exercisemanagement.results.inbody.DeleteResult;
import com.kgh.exercisemanagement.results.inbody.ModifyResult;
import com.kgh.exercisemanagement.results.inbody.RegisterResult;
import org.apache.catalina.User;
import org.apache.ibatis.annotations.Param;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.SessionAttribute;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
public class InbodyService {
    private final InbodyMapper inbodyMapper;


    @Autowired
    public InbodyService(InbodyMapper inbodyMapper) {
        this.inbodyMapper = inbodyMapper;

    }

    public DeleteResult deleteInbody(UserEntity signedUser, LocalDate inbodyAt) {
        if (signedUser == null || signedUser.isDeleted() || signedUser.isSuspended()) {
            return DeleteResult.FAILURE;
        }
        return this.inbodyMapper.deleteByUserIdAndInbodyAt(signedUser.getId(), inbodyAt) > 0 ? DeleteResult.SUCCESS : DeleteResult.FAILURE;

    }

    public InbodyEntity[] getInbodyLogs(UserEntity signedUser) {
        if (signedUser == null || signedUser.isDeleted() || signedUser.isSuspended()) {
            return null;
        }
        return this.inbodyMapper.selectAll(signedUser.getId());
    }

    public ModifyResult modifyInbody(UserEntity signedUser, LocalDate originalInbodyAt, InbodyEntity inbody) {
        if (signedUser == null || signedUser.isDeleted() || signedUser.isSuspended()) {
            return ModifyResult.FAILURE;
        }
        if (originalInbodyAt == null || inbody == null) {
            return ModifyResult.FAILURE;
        }
        InbodyEntity dbInbody = this.inbodyMapper.selectByUserIdAndInbodyAt(signedUser.getId(), originalInbodyAt);
        if (dbInbody == null) {
            return ModifyResult.FAILURE;
        }
        dbInbody.setInbodyAt(inbody.getInbodyAt());
        dbInbody.setHeight(inbody.getHeight());
        dbInbody.setWeight(inbody.getWeight());
        dbInbody.setSkeletalMuscleMass(inbody.getSkeletalMuscleMass());
        dbInbody.setBodyFatMass(inbody.getBodyFatMass());
        return this.inbodyMapper.update(signedUser.getId(), originalInbodyAt, dbInbody) > 0 ? ModifyResult.SUCCESS : ModifyResult.FAILURE;
    }

    public RegisterResult registerInbody(InbodyEntity inbody, UserEntity signedUser) {
        if (inbody == null ||
                inbody.getUserId() == null ||
                inbody.getInbodyAt() == null) {
            System.out.println(1);
            return RegisterResult.FAILURE;
        }
        if (signedUser == null) {
            System.out.println(2);
            return RegisterResult.FAILURE;
        }

        inbody.setCreatedAt(LocalDateTime.now());
        inbody.setSkeletalMuscleMass(inbody.getSkeletalMuscleMass());
        inbody.setBodyFatMass(inbody.getBodyFatMass());
        if (this.inbodyMapper.insertInbody(inbody) > 0) {
            signedUser.setHeight(inbody.getHeight());
            signedUser.setWeight(inbody.getWeight());
            return RegisterResult.SUCCESS;
        } else {
            System.out.println(3);
            return RegisterResult.FAILURE;
        }
    }

    public InbodyEntity selectLatestById(@Param(value = "userId") String userId) {
        return this.inbodyMapper.selectLatestById(userId);
    }
}
