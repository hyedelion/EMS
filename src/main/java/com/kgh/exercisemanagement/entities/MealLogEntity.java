package com.kgh.exercisemanagement.entities;

import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@EqualsAndHashCode(of = "id")
public class MealLogEntity {
    private String id;
    private LocalDate mealAt;
    private String mealType;
    private String mealInput;
    private LocalDateTime createdAt;
    private LocalDateTime modifiedAt;
    private Double kcal;
}
