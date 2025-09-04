package com.kgh.exercisemanagement.entities;

import lombok.*;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@EqualsAndHashCode(of = "type")
public class ExerciseTypeEntity {
    private String type;
    private String displayText;
    private int typeOrder;
}
