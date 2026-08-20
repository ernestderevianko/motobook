package com.motobook.motobook_backend.dto;

import com.motobook.motobook_backend.entity.User;
import lombok.Data;

@Data
public class UserAdminDto {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String role;
    private boolean blocked;

    public static UserAdminDto fromEntity(User u) {
        UserAdminDto dto = new UserAdminDto();
        dto.setId(u.getId());
        dto.setFirstName(u.getFirstName());
        dto.setLastName(u.getLastName());
        dto.setEmail(u.getEmail());
        dto.setRole(u.getRole().name());
        dto.setBlocked(u.isBlocked());
        return dto;
    }
}