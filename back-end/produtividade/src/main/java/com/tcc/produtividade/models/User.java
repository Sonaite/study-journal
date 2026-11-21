package com.tcc.produtividade.models;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.ToString;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDateTime;
import java.util.List;

@Entity 
@Table(name = "usuarios") 
@Getter
@Setter
@NoArgsConstructor
@ToString
public class User {

    @Id 
    @GeneratedValue(strategy = GenerationType.IDENTITY) 
    private Long id;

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
    @JsonProperty(value = "senha", access = JsonProperty.Access.WRITE_ONLY)
    @ToString.Exclude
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

    // 🌟 RELACIONAMENTOS EM CASCATA PARA EXCLUSÃO DA CONTA (Apaga tudo vinculado ao usuário automaticamente)
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Anotacao> anotacoes;

    @OneToMany(mappedBy = "usuario", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Disciplina> disciplinas;

    @OneToMany(mappedBy = "usuario", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Habito> habitos;

    @OneToMany(mappedBy = "usuario", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Meta> metas;

    @OneToMany(mappedBy = "usuario", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<RegistroEstudo> registrosEstudo;

    public User(Long id, Boolean onboardingComplete, String nome, String email, String senha,
                String curso, String objetivo, LocalDateTime dataCadastro, List<Anotacao> anotacoes,
                List<Disciplina> disciplinas, List<Habito> habitos, List<Meta> metas,
                List<RegistroEstudo> registrosEstudo) {
        this.id = id;
        this.onboardingComplete = onboardingComplete;
        this.nome = nome;
        this.email = email;
        this.senha = senha;
        this.curso = curso;
        this.objetivo = objetivo;
        this.dataCadastro = dataCadastro;
        this.anotacoes = anotacoes;
        this.disciplinas = disciplinas;
        this.habitos = habitos;
        this.metas = metas;
        this.registrosEstudo = registrosEstudo;
    }

    @PrePersist 
    protected void onCreate() {
        if (this.dataCadastro == null) {
            this.dataCadastro = LocalDateTime.now(); 
        }
        if (this.onboardingComplete == null) {
            this.onboardingComplete = false;
        }
    }
}