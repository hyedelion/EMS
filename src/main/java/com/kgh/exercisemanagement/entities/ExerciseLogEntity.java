package com.kgh.exercisemanagement.entities;

import lombok.*;

import java.time.LocalDateTime;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@EqualsAndHashCode(of = "id")
public class ExerciseLogEntity {
    private String id;
    private LocalDateTime exerciseAt;
    private String exerciseType;
    private String exerciseName;
    private Integer exerciseTime;
    private String detail;
    private LocalDateTime createdAt;
    private LocalDateTime modifiedAt;
    private String memo;
}
