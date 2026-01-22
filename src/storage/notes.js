import AsyncStorage from '@react-native-async-storage/async-storage';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

const NOTES_KEY = 'notes';

export const loadNotes = async () => {
    try {
        const jsonValue = await AsyncStorage.getItem(NOTES_KEY);
        return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (e) {
        console.error('Failed to load notes', e);
        throw e;
    }
};

export const addNote = async (noteData) => {
    try {
        const notes = await loadNotes();
        const newNote = {
            id: uuidv4(),
            title: noteData.title,
            content: noteData.content,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        const updatedNotes = [newNote, ...notes];
        await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(updatedNotes));
        return newNote;
    } catch (e) {
        console.error('Failed to add note', e);
        throw e;
    }
};

export const updateNote = async (noteData) => {
    try {
        const notes = await loadNotes();
        const updatedNotes = notes.map((note) =>
            note.id === noteData.id
                ? { ...note, ...noteData, updatedAt: new Date().toISOString() }
                : note
        );
        await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(updatedNotes));
    } catch (e) {
        console.error('Failed to update note', e);
        throw e;
    }
};

export const deleteNote = async (id) => {
    try {
        const notes = await loadNotes();
        const updatedNotes = notes.filter((note) => note.id !== id);
        await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(updatedNotes));
    } catch (e) {
        console.error('Failed to delete note', e);
        throw e;
    }
};
