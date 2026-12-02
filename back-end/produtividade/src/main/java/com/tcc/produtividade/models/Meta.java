package com.tcc.produtividade.models;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDate;

@Getter
@Setter
@Entity
@Table(name = "metas") 
public class Meta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) 
    private Long id;

    @Column(nullable = false) 
    private String nome;

    @Column(name = "data_inicio")
    private LocalDate dataInicio;

    @Column(name = "data_fim")
    private LocalDate dataFim; 

    // Relacionamento real com o Usuário
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "usuario_id", nullable = false) 
    @JsonIgnore // Evita loop infinito no JSON
    private User usuario;

    @Column(name = "ja_realizado")
    private int jaRealizado = 0; 

    @Column(name = "meta_total")
    private int metaTotal = 1; 

    private String unidade; 

    @Column(name = "prazo_final")
    private LocalDate prazoFinal; 

    // Propriedade calculada para entregar o usuarioId no JSON ao Front-end de forma limpa
    public Long getUsuarioId() {
        return usuario != null ? usuario.getId() : null;
    }

    @JsonProperty(value = "concluida", access = JsonProperty.Access.READ_ONLY)
    public boolean isConcluida() {
        return metaTotal > 0 && jaRealizado >= metaTotal;
    }

    public Meta() {
    }

    public Meta(String nome, int jaRealizado, int metaTotal, String unidade, LocalDate prazoFinal, User usuario) {
        this.nome = nome;
        this.jaRealizado = jaRealizado;
        this.metaTotal = metaTotal;
        this.unidade = unidade;
        this.prazoFinal = prazoFinal;
        this.usuario = usuario;
        this.dataInicio = LocalDate.now();
        this.dataFim = isConcluida() ? LocalDate.now() : null;
    }
}