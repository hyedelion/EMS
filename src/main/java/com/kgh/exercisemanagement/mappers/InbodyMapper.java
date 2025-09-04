package com.kgh.exercisemanagement.mappers;

import com.kgh.exercisemanagement.entities.InbodyEntity;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDate;

@Mapper
public interface InbodyMapper {
    int deleteByUserIdAndInbodyAt(@Param(value = "userId") String userId,
                                  @Param(value = "inbodyAt") LocalDate inbodyAt);

    int insertInbody(@Param(value = "inbody") InbodyEntity inbody);

    InbodyEntity selectByUserIdAndInbodyAt(@Param(value = "userId") String userId,
                                           @Param(value = "inbodyAt") LocalDate inbodyAt);

    InbodyEntity selectLatestById(@Param(value = "userId") String userId);

    InbodyEntity[] selectAll(@Param(value = "userId") String userId);

    int update(@Param(value = "userId") String userId,
               @Param(value = "inbodyAt") LocalDate inbodyAt,
               @Param(value = "inbody") InbodyEntity inbody);

    InbodyEntity selectRecentInbody(@Param(value = "userId") String userId);
}
