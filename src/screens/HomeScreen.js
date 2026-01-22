import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, TextInput, SafeAreaView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { loadNotes, deleteNote } from '../storage/notes';
import NoteItem from '../components/NoteItem';
import { colors, globalStyles } from '../styles';
import { useIsFocused } from '@react-navigation/native';

const HomeScreen = () => {
    const navigation = useNavigation();
    const isFocused = useIsFocused();
    const [notes, setNotes] = useState([]);
    const [filteredNotes, setFilteredNotes] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);

    const fetchNotes = async () => {
        try {
            const loadedNotes = await loadNotes();
            setNotes(loadedNotes);
            setFilteredNotes(
                loadedNotes.filter(
                    (note) =>
                        note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        note.content.toLowerCase().includes(searchQuery.toLowerCase())
                )
            );
        } catch (error) {
            Alert.alert('Error', 'Failed to load notes');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isFocused) {
            fetchNotes();
        }
    }, [isFocused]);

    useEffect(() => {
        if (notes.length > 0) {
            const filtered = notes.filter(note =>
                note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                note.content.toLowerCase().includes(searchQuery.toLowerCase())
            );
            setFilteredNotes(filtered);
        } else {
            setFilteredNotes([]);
        }
    }, [searchQuery, notes]);


    const handleDelete = async (noteId) => {
        try {
            await deleteNote(noteId);
            const updatedNotes = notes.filter((note) => note.id !== noteId);
            setNotes(updatedNotes);
            setFilteredNotes(updatedNotes.filter(
                (note) =>
                    note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    note.content.toLowerCase().includes(searchQuery.toLowerCase())
            ));
            Alert.alert('Success', 'Note deleted');
        } catch (error) {
            Alert.alert('Error', 'Failed to delete note');
        }
    };

    const handleSearch = (query) => {
        setSearchQuery(query);
    };

    const renderItem = ({ item }) => (
        <NoteItem
            note={item}
            onPress={() => navigation.navigate('EditNote', { note: item })}
            onDelete={handleDelete}
        />
    );

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <Text style={styles.loadingText}>Loading...</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.searchContainer}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search notes..."
                    placeholderTextColor={colors.placeholder}
                    value={searchQuery}
                    onChangeText={handleSearch}
                />
            </View>
            <FlatList
                data={filteredNotes}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                ListEmptyComponent={<Text style={styles.emptyText}>No notes yet. Add one!</Text>}
            />
            <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('AddNote')}>
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    searchContainer: { padding: 16 },
    searchInput: { ...globalStyles.input, fontSize: 16 },
    emptyText: { ...globalStyles.body, textAlign: 'center', marginTop: 20 },
    loadingText: { ...globalStyles.body, textAlign: 'center', marginTop: 20 },
    fab: {
        position: 'absolute',
        bottom: 20,
        right: 20,
        backgroundColor: colors.primary,
        width: 56,
        height: 56,
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center',
        ...globalStyles.shadow,
    },
    fabText: { color: colors.white, fontSize: 24, fontWeight: 'bold' },
});

export default HomeScreen;
