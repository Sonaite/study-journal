package com.tcc.produtividade.services;

import com.tcc.produtividade.models.Habito;
import com.tcc.produtividade.models.RegistroHabito;
import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.HabitoRepository;
import com.tcc.produtividade.repositories.RegistroHabitoRepository;
import com.tcc.produtividade.repositories.UserRepository;
import com.tcc.produtividade.security.UserAccess;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class HabitoService {

    @Autowired
    private HabitoRepository habitoRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RegistroHabitoRepository registroHabitoRepository;

    // Método para criar um novo hábito vinculado a um usuário
    public Habito criarHabito(String nome, String frequencia, Long usuarioId) {
        // Busca o usuário no banco de dados para garantir que ele existe
        User usuario = userRepository.findById(usuarioId)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado!"));

        // 🌟 CORRIGIDO AQUI: Passamos o 'usuarioId' (Long) direto para o construtor, batendo com a Model
        Habito novoHabito = new Habito(nome, frequencia, usuarioId);
        
        // Salva e retorna o hábito inserido no banco
        return habitoRepository.save(novoHabito);
    }

    // Método para listar todos os hábitos de um usuário específico
    public List<Habito> listarHabitosPorUsuario(Long usuarioId) {
        return habitoRepository.findByUsuarioId(usuarioId);
    }

    public Habito editarHabito(Long id, String nome, String frequencia, Long authenticatedUserId) {
        Habito habito = habitoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Hábito não encontrado!"));
        UserAccess.requireOwner(habito.getUsuarioId(), authenticatedUserId);

        habito.setNome(nome);
        habito.setFrequencia(frequencia);
        return habitoRepository.save(habito);
    }

// Método para alternar o status do dia (Check/Uncheck na bolinha verde)
    public void alternarDiaHabito(Long habitoId, LocalDate data, Long authenticatedUserId) {
        Habito habito = habitoRepository.findById(habitoId)
                .orElseThrow(() -> new RuntimeException("Hábito não encontrado!"));
        UserAccess.requireOwner(habito.getUsuarioId(), authenticatedUserId);

        // Verifica se a bolinha já estava marcada (se já existia o registro nesse dia)
        Optional<RegistroHabito> registroExistente = registroHabitoRepository.findByHabitoIdAndData(habitoId, data);

        if (registroExistente.isPresent()) {
            RegistroHabito registro = registroExistente.get();
            
            // 🌟 A MÁGICA CONTRA O EFEITO ZUMBI ESTÁ AQUI:
            // 1. Removemos o registro da lista em memória para o Java não recriar ele
            if (habito.getRegistros() != null) {
                habito.getRegistros().removeIf(r -> r.getId().equals(registro.getId()));
            }
            
            // 2. Agora sim apagamos do banco de dados em segurança
            registroHabitoRepository.delete(registro);
        } else {
            // Se não existia, significa que ele quer MARCAR (ficar verde)
            RegistroHabito novoRegistro = new RegistroHabito(data, habito);
            registroHabitoRepository.save(novoRegistro);
        }
    }

    // Método para EXCLUIR o hábito permanentemente
    public void excluirHabito(Long id, Long authenticatedUserId) {
        Habito habito = habitoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Hábito não encontrado!"));
        UserAccess.requireOwner(habito.getUsuarioId(), authenticatedUserId);
        
        // Como configuramos o CASCADE na Model, deletar o hábito vai limpar os registros automaticamente no banco
        habitoRepository.delete(habito);
    }
}