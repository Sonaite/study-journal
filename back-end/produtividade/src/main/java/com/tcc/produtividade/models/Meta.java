package com.tcc.produtividade.models;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@Entity
@Table(name = "metas") // Define o nome da tabela no MySQL
public class Meta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // ID auto-incremento no banco
    private Long id;

    @Column(nullable = false) // Torna o campo de descrição obrigatório
    private String nome;

    @Column(name = "data_inicio")
    private LocalDate dataInicio;

    @Column(name = "data_fim")
    private LocalDate dataFim; // Opcional, caso a meta tenha um prazo final

    @Column(nullable = false)
    private boolean concluida = false; // Status para o usuário marcar se já bateu a meta

    // Relacionamento: Muitas metas pertencem a UM usuário
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id", nullable = false) // Cria a chave estrangeira 'usuario_id' na tabela
    private User usuario;
    @Column(name = "ja_realizado")
    private int jaRealizado = 0; // Ex: 10 (começa em 0)

    @Column(name = "meta_total")
    private int metaTotal = 1; // Ex: 100 (evita divisão por zero no progresso)

    private String unidade; // Ex: "Horas", "Páginas", "Reais"

    @Column(name = "prazo_final")
    private LocalDate prazoFinal; // A data que o usuário escolhe no front

    // Construtor padrão obrigatório pelo JPA
    public Meta() {
    };
    // Construtor auxiliar (usado no Onboarding, onde só temos o nome inicial)
    public Meta(String nome, User usuario) {
        this.nome = nome;
        this.usuario = usuario;
        this.jaRealizado = 0;
        this.metaTotal = 1; // Padrão simples inicial
        this.unidade = "Atividade";
        this.concluida = false;
    };

    // Construtor auxiliar para facilitar a criação
    public Meta(String nome, LocalDate dataInicio, User usuario) {
        this.nome = nome;
        this.dataInicio = dataInicio;
        this.usuario = usuario;
        this.concluida = false;
    }
};

   