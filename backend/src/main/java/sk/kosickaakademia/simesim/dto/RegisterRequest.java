package sk.kosickaakademia.simesim.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class RegisterRequest {
    @NotBlank(message = "Používateľské meno je povinné")
    @Size(min = 3, max = 50, message = "Používateľské meno musí mať 3 až 50 znakov")
    private String username;

    @NotBlank(message = "Heslo je povinné")
    @Size(min = 4, max = 100, message = "Heslo musí mať aspoň 4 znaky")
    private String password;

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
}