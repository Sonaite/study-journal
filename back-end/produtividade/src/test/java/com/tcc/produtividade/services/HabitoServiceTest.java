package com.tcc.produtividade.services;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import com.tcc.produtividade.models.Habito;
import com.tcc.produtividade.models.RegistroHabito;
import com.tcc.produtividade.models.User;
import com.tcc.produtividade.repositories.HabitoRepository;
import com.tcc.produtividade.repositories.RegistroHabitoRepository;
import com.tcc.produtividade.repositories.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.access.AccessDeniedException;

@ExtendWith(MockitoExtension.class)
class HabitoServiceTest {

    @Mock
    private HabitoRepository habitoRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private RegistroHabitoRepository registroHabitoRepository;

    @InjectMocks
    private HabitoService habitoService;

    @Test
    void updatesHabitFieldsAndPreservesOwnerAndHistory() {
        Habito habito = new Habito("Leitura", "Diário", 7L);
        habito.setId(3L);
        List<RegistroHabito> registros = List.of(new RegistroHabito(LocalDate.now(), habito));
        habito.setRegistros(registros);
        when(habitoRepository.findById(3L)).thenReturn(Optional.of(habito));
        when(habitoRepository.save(habito)).thenReturn(habito);

        Habito atualizado = habitoService.editarHabito(3L, "Estudar", "Semanal", 7L);

        assertEquals("Estudar", atualizado.getNome());
        assertEquals("Semanal", atualizado.getFrequencia());
        assertEquals(7L, atualizado.getUsuarioId());
        assertSame(registros, atualizado.getRegistros());
        verify(habitoRepository).save(habito);
    }

    @Test
    void rejectsEditingAnotherUsersHabit() {
        Habito habito = new Habito("Leitura", "Diário", 8L);
        habito.setId(3L);
        when(habitoRepository.findById(3L)).thenReturn(Optional.of(habito));

        assertThrows(AccessDeniedException.class,
                () -> habitoService.editarHabito(3L, "Estudar", "Semanal", 7L));

        verify(habitoRepository, never()).save(habito);
    }

    @Test
    void createsHabitForExistingUser() {
        User usuario = new User();
        usuario.setId(7L);
        when(userRepository.findById(7L)).thenReturn(Optional.of(usuario));
        when(habitoRepository.save(any(Habito.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Habito criado = habitoService.criarHabito("Leitura", "Diário", 7L);

        assertEquals("Leitura", criado.getNome());
        assertEquals("Diário", criado.getFrequencia());
        assertEquals(7L, criado.getUsuarioId());
        verify(habitoRepository).save(any(Habito.class));
    }

    @Test
    void rejectsInvalidFrequencyOnCreationAndEditing() {
        IllegalArgumentException creationException = assertThrows(
                IllegalArgumentException.class,
                () -> habitoService.criarHabito("Leitura", "Mensal", 7L));
        assertEquals("Frequência inválida. Use: Diário ou Semanal.",
                creationException.getMessage());

        IllegalArgumentException editingException = assertThrows(
                IllegalArgumentException.class,
                () -> habitoService.editarHabito(3L, "Estudar", "Diária", 7L));
        assertEquals("Frequência inválida. Use: Diário ou Semanal.",
                editingException.getMessage());

        verify(habitoRepository, never()).save(any(Habito.class));
    }

    @Test
    void rejectsMissingFrequencyOnCreation() {
        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> habitoService.criarHabito("Leitura", null, 7L));

        assertEquals("Frequência inválida. Use: Diário ou Semanal.",
                exception.getMessage());
        verify(habitoRepository, never()).save(any(Habito.class));
    }

    @Test
    void rejectsHabitCreationWhenUserDoesNotExist() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> habitoService.criarHabito("Leitura", "Diário", 99L));

        assertEquals("Usuário não encontrado!", exception.getMessage());
        verify(habitoRepository, never()).save(any(Habito.class));
    }

    @Test
    void listsHabitsForRequestedUser() {
        Habito habito = new Habito("Leitura", "Diário", 7L);
        when(habitoRepository.findByUsuarioId(7L)).thenReturn(List.of(habito));

        List<Habito> resultado = habitoService.listarHabitosPorUsuario(7L);

        assertEquals(List.of(habito), resultado);
        verify(habitoRepository).findByUsuarioId(7L);
    }

    @Test
    void handlesConcurrentDuplicateHabitDayAsAlreadyMarked() {
        LocalDate data = LocalDate.of(2026, 11, 22);
        Habito habito = new Habito("Leitura", "Diário", 7L);
        habito.setId(3L);
        RegistroHabito existente = new RegistroHabito(data, habito);

        when(habitoRepository.findById(3L)).thenReturn(Optional.of(habito));
        when(registroHabitoRepository.findByHabitoIdAndData(3L, data))
                .thenReturn(Optional.empty(), Optional.of(existente));
        when(registroHabitoRepository.save(any(RegistroHabito.class)))
                .thenThrow(new DataIntegrityViolationException("duplicate"));

        habitoService.alternarDiaHabito(3L, data, 7L);

        verify(registroHabitoRepository).save(any(RegistroHabito.class));
    }

    @Test
    void rejectsHabitDayConflictWhenNoConcurrentRecordExists() {
        LocalDate data = LocalDate.of(2026, 11, 22);
        Habito habito = new Habito("Leitura", "Diário", 7L);
        habito.setId(3L);

        when(habitoRepository.findById(3L)).thenReturn(Optional.of(habito));
        when(registroHabitoRepository.findByHabitoIdAndData(3L, data))
                .thenReturn(Optional.empty(), Optional.empty());
        when(registroHabitoRepository.save(any(RegistroHabito.class)))
                .thenThrow(new DataIntegrityViolationException("duplicate"));

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> habitoService.alternarDiaHabito(3L, data, 7L));

        assertEquals("Não foi possível registrar o hábito nesta data.",
                exception.getMessage());
    }

    @Test
    void marksHabitDayWhenNoRecordExists() {
        LocalDate data = LocalDate.of(2026, 11, 22);
        Habito habito = new Habito("Leitura", "Diário", 7L);
        habito.setId(3L);
        when(habitoRepository.findById(3L)).thenReturn(Optional.of(habito));
        when(registroHabitoRepository.findByHabitoIdAndData(3L, data)).thenReturn(Optional.empty());

        habitoService.alternarDiaHabito(3L, data, 7L);

        ArgumentCaptor<RegistroHabito> registroCaptor = ArgumentCaptor.forClass(RegistroHabito.class);
        verify(registroHabitoRepository).save(registroCaptor.capture());
        assertEquals(data, registroCaptor.getValue().getData());
        assertSame(habito, registroCaptor.getValue().getHabito());
    }

    @Test
    void unmarksHabitDayAndRemovesRecordFromLoadedHistory() {
        LocalDate data = LocalDate.of(2026, 11, 22);
        Habito habito = new Habito("Leitura", "Diário", 7L);
        habito.setId(3L);
        RegistroHabito registro = new RegistroHabito(data, habito);
        registro.setId(11L);
        List<RegistroHabito> historico = new ArrayList<>(List.of(registro));
        habito.setRegistros(historico);
        when(habitoRepository.findById(3L)).thenReturn(Optional.of(habito));
        when(registroHabitoRepository.findByHabitoIdAndData(3L, data))
                .thenReturn(Optional.of(registro));

        habitoService.alternarDiaHabito(3L, data, 7L);

        verify(registroHabitoRepository).delete(registro);
        assertTrue(historico.isEmpty());
        verify(registroHabitoRepository, never()).save(any(RegistroHabito.class));
    }

    @Test
    void rejectsMarkingDayForAnotherUsersHabit() {
        LocalDate data = LocalDate.of(2026, 11, 22);
        Habito habito = new Habito("Leitura", "Diário", 8L);
        habito.setId(3L);
        when(habitoRepository.findById(3L)).thenReturn(Optional.of(habito));

        assertThrows(AccessDeniedException.class,
                () -> habitoService.alternarDiaHabito(3L, data, 7L));

        verify(registroHabitoRepository, never()).findByHabitoIdAndData(3L, data);
        verify(registroHabitoRepository, never()).save(any(RegistroHabito.class));
        verify(registroHabitoRepository, never()).delete(any(RegistroHabito.class));
    }

    @Test
    void deletesOwnHabitAndRejectsAnotherUsersHabit() {
        Habito proprio = new Habito("Leitura", "Diário", 7L);
        proprio.setId(3L);
        when(habitoRepository.findById(3L)).thenReturn(Optional.of(proprio));

        habitoService.excluirHabito(3L, 7L);
        verify(habitoRepository).delete(proprio);

        Habito alheio = new Habito("Corrida", "Semanal", 8L);
        alheio.setId(4L);
        when(habitoRepository.findById(4L)).thenReturn(Optional.of(alheio));

        assertThrows(AccessDeniedException.class,
                () -> habitoService.excluirHabito(4L, 7L));

        verify(habitoRepository, never()).delete(alheio);
    }

    @Test
    void rejectsEditingMissingHabit() {
        when(habitoRepository.findById(404L)).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> habitoService.editarHabito(404L, "Leitura", "Diário", 7L));

        assertEquals("Hábito não encontrado!", exception.getMessage());
        verify(habitoRepository, never()).save(any(Habito.class));
    }
}
