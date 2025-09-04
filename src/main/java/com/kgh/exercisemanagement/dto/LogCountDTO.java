package com.kgh.exercisemanagement.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class LogCountDTO {
    private int exerciseCount;
    private int mealCount;
    private int inbodyCount;
}
