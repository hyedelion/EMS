package com.kgh.exercisemanagement.results.user;

public enum RegisterResult {
    FAILURE,                        //실패
    FAILURE_ID_NOT_AVAILABLE,       //ID 중복
    FAILURE_TEL_NOT_AVAILABLE,      //전화번호 중복
    SUCCESS                         //성공
}
