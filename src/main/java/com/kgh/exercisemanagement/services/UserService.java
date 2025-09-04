package com.kgh.exercisemanagement.services;

import com.kgh.exercisemanagement.dto.LogCountDTO;
import com.kgh.exercisemanagement.entities.*;
import com.kgh.exercisemanagement.mappers.*;
import com.kgh.exercisemanagement.results.user.*;
import com.kgh.exercisemanagement.utils.CryptoUtils;
import com.kgh.exercisemanagement.utils.RegionData;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;

@Service
public class UserService {
    public static boolean isIdInvalid(String input) {
        return input != null && input.matches("^[A-Za-z0-9]{6,20}$");
    }

    public static boolean isPasswordInvalid(String input) {
        return input != null && input.matches("^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d!@#$%^&*()]{8,20}$");
    }

    public static boolean isNameInvalid(String input) {
        return input != null && input.matches("^[가-힣]{2,10}$");
    }

    public static boolean isBirthInvalid(String input) {
        return input != null && input.matches("^(\\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[1-2][0-9]|3[0-1])$");
    }

    public static boolean isTelInvalid(String input) {
        return input != null && input.matches("^01[016789]-\\d{3,4}-\\d{4}$");
    }

    public static boolean isGenderInvalid(String input) {
        return input != null && input.matches("^[MF]$");
    }

    public static boolean isHeightInvalid(double input) {
        return input <= 300 && input >= 100;
    }

    public static boolean isWeightInvalid(double input) {
        return input <= 200 && input >= 30;
    }

    public static double roundOneDecimalPlace(Double input) {
        try {
            return Math.round(input * 10.0) / 10.0;
        } catch (Exception e) {
            throw new RuntimeException("Failed : Round to one decimal place", e);
        }
    }

    private final UserMapper userMapper;
    private final ExerciseLogMapper exerciseLogMapper;
    private final ExerciseTypeMapper exerciseTypeMapper;
    private final MealLogMapper mealLogMapper;
    private final MealTypeMapper mealTypeMapper;
    private final InbodyMapper inbodyMapper;

    @Autowired
    public UserService(UserMapper userMapper, ExerciseLogMapper exerciseLogMapper, ExerciseTypeMapper exerciseTypeMapper, MealLogMapper mealLogMapper, MealTypeMapper mealTypeMapper, InbodyMapper inbodyMapper) {
        this.userMapper = userMapper;
        this.exerciseLogMapper = exerciseLogMapper;
        this.exerciseTypeMapper = exerciseTypeMapper;
        this.mealLogMapper = mealLogMapper;
        this.mealTypeMapper = mealTypeMapper;
        this.inbodyMapper = inbodyMapper;
    }

    public EditResult edit(UserEntity signedUser, UserEntity user) {
        if (signedUser == null
                || signedUser.isDeleted()
                || signedUser.isSuspended()) {
            return EditResult.FAILURE_SESSION_EXPIRED;
        }
        if (user == null
                || !isPasswordInvalid(user.getPassword())
                || !isNameInvalid(user.getName())
                || !isBirthInvalid(user.getBirth().toString())
                || !isTelInvalid(user.getTel())
                || !isGenderInvalid(user.getGender())) {
            return EditResult.FAILURE;
        }
        if (!signedUser.getPassword().equals(CryptoUtils.hashSha512(user.getPassword(), signedUser.getSalt()))) {
            return EditResult.FAILURE_INCONSISTENT;
        }

        if (user.getAddressSido() != null) {
            if (!RegionData.isSidoInvalid(user.getAddressSido())) {
                return EditResult.FAILURE;
            } else {
                signedUser.setAddressSido(user.getAddressSido());
            }
        } else {
            signedUser.setAddressSido(null);
        }
        if (user.getAddressSido() == null && user.getAddressGugun() != null) {
            return EditResult.FAILURE;
        }
        if (user.getAddressSido() != null
                && user.getAddressGugun() != null) {
            if (!RegionData.isGugunInvalid(user.getAddressSido(), user.getAddressGugun())) {
                return EditResult.FAILURE;
            } else {
                signedUser.setAddressGugun(user.getAddressGugun());
            }
        } else {
            signedUser.setAddressGugun(null);
        }
        if (user.getHeight() != null) {
            if (!isHeightInvalid(user.getHeight())) {
                return EditResult.FAILURE;
            }
            signedUser.setHeight(roundOneDecimalPlace(user.getHeight()));
        } else {
            signedUser.setHeight(null);
        }
        if (user.getWeight() != null) {
            if (!isWeightInvalid(user.getWeight())) {
                return EditResult.FAILURE;
            }
            signedUser.setWeight(roundOneDecimalPlace(user.getWeight()));
        } else {
            signedUser.setWeight(null);
        }

        signedUser.setName(user.getName());
        signedUser.setBirth(user.getBirth());
        signedUser.setTel(user.getTel());
        signedUser.setGender(user.getGender());
        signedUser.setModifiedAt(LocalDateTime.now());

        return this.userMapper.update(signedUser) > 0
                ? EditResult.SUCCESS
                : EditResult.FAILURE;
    }

    public LogCountDTO getLogCounts(String id) {
        return this.userMapper.selectLogCountById(id);
    }

    public MealLogEntity getRecentMealLog(String id) {

        MealLogEntity mealLog = this.mealLogMapper.selectRecentMeal(id);
        if (mealLog == null) {
            return mealLog;
        }

        MealTypeEntity[] mealTypes = this.mealTypeMapper.selectTypeAll();
        for (MealTypeEntity mealType : mealTypes) {
            if (mealLog.getMealType().equals(mealType.getType())) {
                mealLog.setMealType(mealType.getDisplayText());
                break;
            }
        }
        if (mealLog.getKcal() == null){
            mealLog.setKcal(0.0);
        }
        return mealLog;
    }

    public ExerciseLogEntity getRecentExerciseLog(String id) {

        ExerciseLogEntity exerciseLog = this.exerciseLogMapper.selectRecentExercise(id);
        if (exerciseLog == null) {
            return exerciseLog;
        }

        ExerciseTypeEntity exerciseType = this.exerciseTypeMapper.selectByType(exerciseLog.getExerciseType());

        exerciseLog.setExerciseType(exerciseType.getDisplayText());
        return exerciseLog;
    }

    public InbodyEntity getRecentInbodyLog(String id) {
        InbodyEntity inbodyLog = this.inbodyMapper.selectRecentInbody(id);
        return inbodyLog;
    }

    public LoginResult login(UserEntity user) {
        if (user == null ||
                !UserService.isIdInvalid(user.getId()) ||
                !UserService.isPasswordInvalid(user.getPassword())) {
            return LoginResult.FAILURE;
        }

        UserEntity dbUser = userMapper.selectById(user.getId());
        if (dbUser == null) {
            return LoginResult.FAILURE;
        }
        if (dbUser.isDeleted()) {
            return LoginResult.FAILURE;
        }

        String hashedPassword = CryptoUtils.hashSha512(user.getPassword(), dbUser.getSalt());
        if (!hashedPassword.equals(dbUser.getPassword())) {
            return LoginResult.FAILURE;
        }

        if (dbUser.isSuspended()) {
            return LoginResult.FAILURE_SUSPENDED;
        }

        user.setPassword(dbUser.getPassword());
        user.setSalt(dbUser.getSalt());
        user.setName(dbUser.getName());
        user.setBirth(dbUser.getBirth());
        user.setTel(dbUser.getTel());
        user.setGender(dbUser.getGender());
        user.setTermAgreedAt(dbUser.getTermAgreedAt());
        user.setMarketingAgreedAt(dbUser.getMarketingAgreedAt());
        user.setAdmin(dbUser.isAdmin());
        user.setDeleted(dbUser.isDeleted());
        user.setSuspended(dbUser.isSuspended());
        user.setCreatedAt(dbUser.getCreatedAt());
        user.setModifiedAt(dbUser.getModifiedAt());
        user.setAddressSido(dbUser.getAddressSido());
        user.setAddressGugun(dbUser.getAddressGugun());
        user.setHeight(dbUser.getHeight());
        user.setWeight(dbUser.getWeight());

        return LoginResult.SUCCESS;
    }

    ;

    public RegisterResult register(UserEntity user, boolean isMarketingChecked) {
        if (user == null
                || !isIdInvalid(user.getId())
                || !isPasswordInvalid(user.getPassword())
                || !isNameInvalid(user.getName())
                || !isTelInvalid(user.getTel())) {
            return RegisterResult.FAILURE;
        }
        if (this.userMapper.selectCountById(user.getId()) > 0) {
            return RegisterResult.FAILURE_ID_NOT_AVAILABLE;
        }
        if (this.userMapper.selectCountByTel(user.getTel()) > 0) {
            return RegisterResult.FAILURE_TEL_NOT_AVAILABLE;
        }
        String salt = CryptoUtils.getRandomSalt();
        user.setSalt(salt);
        user.setPassword(CryptoUtils.hashSha512(user.getPassword(), salt));
        user.setTermAgreedAt(LocalDate.now());
        user.setMarketingAgreedAt(isMarketingChecked ? LocalDate.now() : null);
        user.setAdmin(false);
        user.setDeleted(false);
        user.setSuspended(false);
        user.setCreatedAt(LocalDateTime.now());
        user.setModifiedAt(null);
        if (user.getAddressSido() != null) {
            if (!RegionData.isSidoInvalid(user.getAddressSido())) {
                return RegisterResult.FAILURE;
            }
        }
        if (user.getAddressSido() == null && user.getAddressGugun() != null) {
            return RegisterResult.FAILURE;
        }
        if (user.getAddressSido() != null
                && user.getAddressGugun() != null
                && !RegionData.isGugunInvalid(user.getAddressSido(), user.getAddressGugun())) {
            return RegisterResult.FAILURE;
        }
        if (user.getHeight() != null) {
            if (!isHeightInvalid(user.getHeight())) {
                return RegisterResult.FAILURE;
            }
            user.setHeight(roundOneDecimalPlace(user.getHeight()));
        }
        if (user.getWeight() != null) {
            if (!isWeightInvalid(user.getWeight())) {
                return RegisterResult.FAILURE;
            }
            user.setWeight(roundOneDecimalPlace(user.getWeight()));
        }

        return this.userMapper.insert(user) > 0
                ? RegisterResult.SUCCESS
                : RegisterResult.FAILURE;
    }

    public ArrayList<String> getAddressSido() {
        return RegionData.getSidoList();
    }

    public ArrayList<String> getAddressGugun(String sido) {
        return RegionData.getGugunList(sido);
    }

    public RecoverResult recoverId(UserEntity user) {
        if (user == null
                || !isNameInvalid(user.getName())
                || !isBirthInvalid(user.getBirth().toString())
                || !isTelInvalid(user.getTel())) {
            return RecoverResult.FAILURE;
        }
        UserEntity dbUser = this.userMapper.selectByTel(user.getTel());
        if (dbUser == null
                || !dbUser.getName().equals(user.getName())
                || !dbUser.getBirth().equals(user.getBirth())) {
            return RecoverResult.FAILURE_INCONSISTENT;
        }

        user.setId(dbUser.getId());
        if (dbUser.isSuspended()) {
            return RecoverResult.FAILURE_SUSPENDED;
        }
        if (dbUser.isDeleted()) {
            return RecoverResult.FAILURE_DELETED;
        }
        return RecoverResult.SUCCESS;
    }

    public RecoverResult recoverPassword(UserEntity user) {
        if (user == null
                || !isIdInvalid(user.getId())
                || !isNameInvalid(user.getName())
                || !isBirthInvalid(user.getBirth().toString())
                || !isTelInvalid(user.getTel())
                || !isPasswordInvalid(user.getPassword())) {
            return RecoverResult.FAILURE;
        }
        UserEntity dbUser = this.userMapper.selectById(user.getId());
        if (dbUser == null
                || !dbUser.getName().equals(user.getName())
                || !dbUser.getBirth().equals(user.getBirth())
                || !dbUser.getTel().equals(user.getTel())) {
            return RecoverResult.FAILURE_INCONSISTENT;
        }
        if (dbUser.isSuspended()) {
            return RecoverResult.FAILURE_SUSPENDED;
        }
        if (dbUser.isDeleted()) {
            return RecoverResult.FAILURE_DELETED;
        }
        String salt = CryptoUtils.getRandomSalt();
        dbUser.setSalt(salt);
        dbUser.setPassword(CryptoUtils.hashSha512(user.getPassword(), salt));
        dbUser.setModifiedAt(LocalDateTime.now());
        return this.userMapper.update(dbUser) > 0
                ? RecoverResult.SUCCESS
                : RecoverResult.FAILURE;
    }

    public DeleteResult delete(UserEntity user, String password) {
        if (password == null || !isPasswordInvalid(password)) {
            return DeleteResult.FAILURE;
        }
        if (!user.getPassword().equals(CryptoUtils.hashSha512(password, user.getSalt()))) {
            return DeleteResult.FAILURE_INCONSISTENT;
        }
        user.setDeleted(true);
        user.setModifiedAt(LocalDateTime.now());
        return this.userMapper.update(user) > 0
                ? DeleteResult.SUCCESS
                : DeleteResult.FAILURE;
    }
}
