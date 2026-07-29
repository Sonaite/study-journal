package com.tcc.produtividade.models;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.ToString;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDateTime;

@Entity 
@Table(name = "usuarios") 
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class User {

    @Id 
    @GeneratedValue(strategy = GenerationType.IDENTITY) 
    private Long id;

    // 🌟 ALTERADO: de 'boolean' para 'Boolean' (Maiúsculo) para evitar o erro de JSON Parse
    @Column(name = "onboarding_complete", nullable = false)
    @JsonProperty("onboardingComplete") 
    private Boolean onboardingComplete = false; 

    @Column(nullable = false, length = 100) 
    @JsonProperty("nome") 
    private String nome;

    @Column(nullable = false, unique = true, length = 100) 
    @JsonProperty("email")
    private String email;

    @Column(nullable = false) 
    @JsonProperty("senha")
    private String senha;

    @Column(name = "curso", nullable = true) 
    @JsonProperty("curso")
    private String curso;

    @Column(name = "objetivo", nullable = false) 
    @JsonProperty("objetivo")
    private String objetivo;

    @Column(name = "data_cadastro", updatable = false) 
    @JsonProperty("dataCadastro")
    private LocalDateTime dataCadastro;

    @PrePersist 
    protected void onCreate() {
        if (this.dataCadastro == null) {
            this.dataCadastro = LocalDateTime.now(); 
        }
        // Garante que se o valor vier nulo do front, o banco salva como falso
        if (this.onboardingComplete == null) {
            this.onboardingComplete = false;
        }
    }
}