package com.tcc.produtividade.services;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import com.tcc.produtividade.models.Disciplina;
import com.tcc.produtividade.models.RegistroEstudo;
import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.DisciplinaRepository;
import com.tcc.produtividade.repositories.RegistroEstudoRepository;
import com.tcc.produtividade.repositories.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

@ExtendWith(MockitoExtension.class)
class RegistroEstudoServiceTest {

    @Mock
    private RegistroEstudoRepository registroRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private DisciplinaRepository disciplinaRepository;

    @InjectMocks
    private RegistroEstudoService registroEstudoService;

    @Test
    void acceptsValidAndAbsentDifficulties() {
        for (String dificuldade : java.util.Arrays.asList("Fácil", "Normal", "Difícil", null)) {
            RegistroEstudoService.validarDificuldade(dificuldade);
        }
    }

    @Test
    void rejectsInvalidDifficultyBeforeSaving() {
        RegistroEstudo registro = new RegistroEstudo();
        registro.setDificuldade("Muito difícil");

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> registroEstudoService.criarRegistro(registro, 4L, 7L));

        assertEquals("Dificuldade inválida. Use: Fácil, Normal ou Difícil.",
                exception.getMessage());
        verify(registroRepository, never()).save(any());
    }

    @Test
    void createsStudyRecordAssociatedWithAuthenticatedUserAndDiscipline() {
        User usuario = new User();
        usuario.setId(7L);
        Disciplina disciplina = new Disciplina();
        disciplina.setId(4L);
        disciplina.setNome("Física");
        disciplina.setUsuario(usuario);

        RegistroEstudo registro = new RegistroEstudo();
        registro.setData(LocalDate.of(2026, 11, 22));
        registro.setTempoEstudado(5400L);
        registro.setDificuldade("Fácil");

        when(userRepository.findById(7L)).thenReturn(Optional.of(usuario));
        when(disciplinaRepository.findById(4L)).thenReturn(Optional.of(disciplina));
        when(registroRepository.save(registro)).thenReturn(registro);

        RegistroEstudo salvo = registroEstudoService.criarRegistro(registro, 4L, 7L);

        assertSame(registro, salvo);
        assertSame(usuario, salvo.getUsuario());
        assertSame(disciplina, salvo.getDisciplina());
        assertEquals(7L, salvo.getUsuarioId());
        assertEquals("Física", salvo.getDisciplinaNome());
        assertEquals(LocalDate.of(2026, 11, 22), salvo.getData());
        assertEquals(5400L, salvo.getTempoEstudado());
        assertEquals("Fácil", salvo.getDificuldade());
        verify(registroRepository).save(registro);
    }

    @Test
    void rejectsCreationWhenAuthenticatedUserDoesNotExist() {
        when(userRepository.findById(7L)).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> registroEstudoService.criarRegistro(new RegistroEstudo(), 4L, 7L));

        assertEquals("Usuário não encontrado", exception.getMessage());
        verify(disciplinaRepository, never()).findById(4L);
        verify(registroRepository, never()).save(any(RegistroEstudo.class));
    }

    @Test
    void rejectsCreationWhenDisciplineDoesNotExist() {
        User usuario = new User();
        usuario.setId(7L);
        when(userRepository.findById(7L)).thenReturn(Optional.of(usuario));
        when(disciplinaRepository.findById(99L)).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> registroEstudoService.criarRegistro(new RegistroEstudo(), 99L, 7L));

        assertEquals("Disciplina não encontrada com o ID: 99", exception.getMessage());
        verify(registroRepository, never()).save(any(RegistroEstudo.class));
    }

    @Test
    void rejectsCreationWithDisciplineOwnedByAnotherUser() {
        User usuarioAutenticado = new User();
        usuarioAutenticado.setId(7L);
        User outroUsuario = new User();
        outroUsuario.setId(8L);
        Disciplina disciplinaAlheia = new Disciplina();
        disciplinaAlheia.setId(4L);
        disciplinaAlheia.setUsuario(outroUsuario);

        when(userRepository.findById(7L)).thenReturn(Optional.of(usuarioAutenticado));
        when(disciplinaRepository.findById(4L)).thenReturn(Optional.of(disciplinaAlheia));

        assertThrows(AccessDeniedException.class,
                () -> registroEstudoService.criarRegistro(new RegistroEstudo(), 4L, 7L));

        verify(registroRepository, never()).save(any(RegistroEstudo.class));
    }

    @Test
    void listsRecordsForRequestedUser() {
        RegistroEstudo registro = new RegistroEstudo();
        registro.setData(LocalDate.of(2026, 11, 22));
        registro.setTempoEstudado(5400L);
        registro.setDificuldade("Fácil");
        when(registroRepository.findByUsuarioId(7L)).thenReturn(List.of(registro));

        List<RegistroEstudo> resultado = registroEstudoService.listarPorUsuario(7L);

        assertEquals(List.of(registro), resultado);
        verify(registroRepository).findByUsuarioId(7L);
    }

    @Test
    void returnsEmptyListWhenUserHasNoStudyRecords() {
        when(registroRepository.findByUsuarioId(7L)).thenReturn(List.of());

        List<RegistroEstudo> resultado = registroEstudoService.listarPorUsuario(7L);

        assertEquals(List.of(), resultado);
        verify(registroRepository).findByUsuarioId(7L);
    }

    @Test
    void deletesStudyRecordOwnedByAuthenticatedUser() {
        User usuario = new User();
        usuario.setId(7L);
        RegistroEstudo registro = new RegistroEstudo();
        registro.setUsuario(usuario);
        when(registroRepository.findById(12L)).thenReturn(Optional.of(registro));

        registroEstudoService.excluirPorId(12L, 7L);

        verify(registroRepository).delete(registro);
    }

    @Test
    void rejectsDeletingStudyRecordOwnedByAnotherUser() {
        User outroUsuario = new User();
        outroUsuario.setId(8L);
        RegistroEstudo registroAlheio = new RegistroEstudo();
        registroAlheio.setUsuario(outroUsuario);
        when(registroRepository.findById(12L)).thenReturn(Optional.of(registroAlheio));

        assertThrows(AccessDeniedException.class,
                () -> registroEstudoService.excluirPorId(12L, 7L));

        verify(registroRepository, never()).delete(registroAlheio);
    }

    @Test
    void reportsMissingStudyRecordOnDeletion() {
        when(registroRepository.findById(404L)).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> registroEstudoService.excluirPorId(404L, 7L));

        assertEquals("Registro de estudo não encontrado", exception.getMessage());
        verify(registroRepository, never()).delete(any(RegistroEstudo.class));
    }
}
