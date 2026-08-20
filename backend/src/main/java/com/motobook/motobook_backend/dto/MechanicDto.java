package com.motobook.motobook_backend.dto;

import com.motobook.motobook_backend.entity.User;
import lombok.Data;

@Data
public class MechanicDto {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;

    public static MechanicDto fromEntity(User u) {
        MechanicDto dto = new MechanicDto();
        dto.setId(u.getId());
        dto.setFirstName(u.getFirstName());
        dto.setLastName(u.getLastName());
        dto.setEmail(u.getEmail());
        return dto;
    }
}