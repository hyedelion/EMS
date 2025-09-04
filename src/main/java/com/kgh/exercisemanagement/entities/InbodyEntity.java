package com.kgh.exercisemanagement.entities;

import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@EqualsAndHashCode(of = "userId")
public class InbodyEntity {
    private String userId;
    private LocalDate inbodyAt;
    private Double height;
    private Double weight;
    private LocalDateTime createdAt;
    private LocalDateTime modifiedAt;
    private Double skeletalMuscleMass;
    private Double bodyFatMass;
}
