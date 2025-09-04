package com.kgh.exercisemanagement.entities;

import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@EqualsAndHashCode(of = "id")
public class UserEntity {
    private String id;
    private String password;
    private String salt;
    private String name;
    private LocalDate birth;
    private String tel;
    private String gender;
    private LocalDate termAgreedAt;
    private LocalDate marketingAgreedAt;
    private boolean isAdmin;
    private boolean isDeleted;
    private boolean isSuspended;
    private LocalDateTime createdAt;
    private LocalDateTime modifiedAt;
    private String addressSido;
    private String addressGugun;
    private Double height;
    private Double weight;
}
