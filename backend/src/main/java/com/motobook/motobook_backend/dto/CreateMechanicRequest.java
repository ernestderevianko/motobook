package com.motobook.motobook_backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CreateMechanicRequest {
    @NotBlank(message = "Ім'я обов'язкове")
    private String firstName;

    @NotBlank(message = "Прізвище обов'язкове")
    private String lastName;

    @Email(message = "Невірний формат email")
    @NotBlank(message = "Email обов'язковий")
    private String email;

    @Size(min = 8, message = "Пароль має містити щонайменше 8 символів")
    private String password;

    private String phone;
}