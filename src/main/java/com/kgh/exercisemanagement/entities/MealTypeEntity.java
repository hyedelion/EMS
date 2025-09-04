package com.kgh.exercisemanagement.entities;

import lombok.*;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@EqualsAndHashCode(of = "type")
public class MealTypeEntity {
    private String type;
    private String displayText;
    private short typeOrder;
}