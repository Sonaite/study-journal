package com.tcc.produtividade.models;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty; // 🌟 IMPORT ADICIONADO
import java.time.LocalDate;

@Getter
@Setter
@Entity
@Table(name = "registros_estudo")
public class RegistroEstudo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 🌟 Mantém o JsonIgnore para evitar o erro de loop infinito
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "disciplina_id", nullable = false)
    @JsonIgnore
    private Disciplina disciplina;

    @Column(nullable = false)
    private LocalDate data;

    @Column(name = "tempo_estudado", nullable = false)
    private Double tempoEstudado; 

    private String dificuldade;

    @Column(name = "duracao_real")
    private String duracaoReal; 

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "usuario_id", nullable = false)
    @JsonIgnore
    private User usuario;

    public Long getUsuarioId() {
        return usuario != null ? usuario.getId() : null;
    }

    //  Cria o campo virtual que o React vai ler
    @JsonProperty("disciplinaNome")
    public String getDisciplinaNome() {
        return disciplina != null ? disciplina.getNome() : "Geral";
    }
}