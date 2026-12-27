/**
 * Confirms account deletion with the user's password.
 */

import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { FontAwesome6 } from '@expo/vector-icons';
import Modal from 'react-native-modal';
import { useTheme } from '../../context/ThemeContext';

interface DeleteAccountModalProps {
  visible: boolean;
  isDeleting: boolean;
  error: string | null;
  notice: string | null;
  onDelete: (password: string) => void;
  onForgotPassword: () => void;
  onClose: () => void;
}

const DeleteAccountModal = ({
  visible,
  isDeleting,
  error,
  notice,
  onDelete,
  onForgotPassword,
  onClose,
}: DeleteAccountModalProps) => {
  const { theme, isDarkMode } = useTheme();
  const [password, setPassword] = useState('');
  const canDelete = password.length > 0 && !isDeleting;
  const close = () => {
    if (!isDeleting) onClose();
  };

  // Never keep a typed password around.
  useEffect(() => {
    if (!visible) setPassword('');
  }, [visible]);

  return (
    <Modal
      isVisible={visible}
      onBackdropPress={close}
      onBackButtonPress={close}
      backdropOpacity={0.5}
      animationIn="zoomIn"
      animationOut="zoomOut"
      avoidKeyboard
    >
      <BlurView
        intensity={30}
        tint={isDarkMode ? 'dark' : 'light'}
        style={[styles.card, { backgroundColor: theme.colors.secondary }]}
      >
        <Text accessibilityRole="header" style={[styles.title, { color: theme.colors.text.primary }]}>
          Delete your account?
        </Text>

        <Text style={[styles.body, { color: theme.colors.text.secondary }]}>
          Your login, profile, prayer history and saved items will be deleted. This cannot be undone.
          {'\n\n'}
          Photos, ratings and notes you added to prayer spaces will stay on the map, without your name.
        </Text>

        <TextInput
          style={[
            styles.input,
            { backgroundColor: theme.colors.primary, color: theme.colors.text.primary },
          ]}
          value={password}
          onChangeText={setPassword}
          placeholder="Enter your password"
          placeholderTextColor={theme.colors.text.muted}
          accessibilityLabel="Password"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="current-password"
          textContentType="password"
          editable={!isDeleting}
        />

        {error && (
          <Text accessibilityLiveRegion="polite" style={[styles.message, { color: theme.colors.text.error }]}>
            {error}
          </Text>
        )}
        {notice && (
          <Text accessibilityLiveRegion="polite" style={[styles.message, { color: theme.colors.text.primary }]}>
            {notice}
          </Text>
        )}

        <TouchableOpacity
          onPress={onForgotPassword}
          disabled={isDeleting}
          accessibilityRole="button"
          style={styles.link}
        >
          <Text style={[styles.linkText, { color: theme.colors.text.primary }]}>Forgot password?</Text>
        </TouchableOpacity>

        <View style={styles.buttons}>
          <TouchableOpacity
            onPress={close}
            disabled={isDeleting}
            accessibilityRole="button"
            activeOpacity={0.7}
            style={[styles.button, { backgroundColor: theme.colors.muted }]}
          >
            <Text style={[styles.buttonText, { color: theme.colors.text.primary }]}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => onDelete(password)}
            disabled={!canDelete}
            accessibilityRole="button"
            accessibilityLabel="Delete account"
            accessibilityState={{ disabled: !canDelete, busy: isDeleting }}
            activeOpacity={0.8}
            style={[styles.button, styles.deleteButton, !password && styles.disabled]}
          >
            {isDeleting ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <FontAwesome6 name="trash" size={16} color="#fff" />
                <Text style={[styles.buttonText, styles.deleteText]}>Delete</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </BlurView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 24,
    gap: 16,
    overflow: 'hidden',
  },
  title: {
    fontSize: 22,
    fontFamily: 'Outfit_700Bold',
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontFamily: 'Outfit_400Regular',
  },
  input: {
    minHeight: 48,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    fontFamily: 'Outfit_500Medium',
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Outfit_500Medium',
  },
  link: {
    minHeight: 44,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  linkText: {
    fontSize: 14,
    fontFamily: 'Outfit_600SemiBold',
    textDecorationLine: 'underline',
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
  },
  buttonText: {
    fontSize: 15,
    fontFamily: 'Outfit_600SemiBold',
  },
  deleteButton: {
    backgroundColor: '#C62828',
  },
  deleteText: {
    color: '#fff',
  },
  disabled: {
    opacity: 0.5,
  },
});

export default DeleteAccountModal;
