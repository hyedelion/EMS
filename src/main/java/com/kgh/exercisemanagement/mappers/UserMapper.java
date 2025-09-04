package com.kgh.exercisemanagement.mappers;

import com.kgh.exercisemanagement.dto.LogCountDTO;
import com.kgh.exercisemanagement.entities.UserEntity;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface UserMapper {
    int insert(@Param("user") UserEntity user);

    UserEntity selectById(@Param("id") String id);

    UserEntity selectByTel(@Param("tel") String tel);

    int selectCountById(@Param(value = "id") String id);

    int selectCountByTel(@Param(value = "tel") String tel);

    int update(@Param(value = "user") UserEntity user);

    LogCountDTO selectLogCountById(@Param(value = "id") String id);
}
