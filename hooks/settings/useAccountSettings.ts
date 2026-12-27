/**
 * Account Settings Hook
 * 
 * ✅ UPDATED: Added structured logging
 * ✅ IMPROVED: Action tracking and error monitoring
 * 
 * Business logic for account management screen.
 * Handles profile editing, sign out, and account deletion.
 * 
 * @version 2.0
 * @since 2025-12-24
 */

import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import {
  deleteAccount,
  getDeleteAccountMessage,
  sendOwnPasswordReset,
} from '../../api/services/user/deleteAccount';
import { useAuthStore } from '../../stores/useAuthStore';
import { useUserProfile, useUpdateUserProfile } from '../../api/services/user/profile';

// ✅ Import structured logging
import { createLogger } from '../../services/logging/logger';

// ✅ Create category-specific logger
const logger = createLogger('Account Settings');

/**
 * Hook for account settings page
 * Manages profile editing, authentication, and account deletion
 * 
 * @returns {Object} Account state and actions
 */
export function useAccountSettings() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, signOut, setUser } = useAuthStore();
  const { data: profile, isLoading } = useUserProfile(user?.uid ?? null);
  const { mutate: updateProfile, isPending: isUpdating } = useUpdateUserProfile();

  const [isEditNameModalVisible, setEditNameModalVisible] = useState(false);
  const [isSignUpModalVisible, setSignUpModalVisible] = useState(false);
  const [newName, setNewName] = useState('');
  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteNotice, setDeleteNotice] = useState<string | null>(null);

  // ✅ Log hook initialization
  useEffect(() => {
    logger.info('Account settings hook mounted', {
      isAuthenticated,
      hasProfile: !!profile,
      userId: user?.uid,
    });
    
    return () => {
      logger.debug('Account settings hook unmounted');
    };
  }, []);

  // ✅ Log profile load
  useEffect(() => {
    if (isLoading) {
      logger.debug('Loading user profile...');
      return;
    }

    if (profile) {
      logger.success('User profile loaded', {
        userId: user?.uid,
        name: profile.name,
        email: profile.email,
        enrolledCoursesCount: profile.enrolledCourses?.length || 0,
      });
    }
  }, [profile, isLoading, user?.uid]);

  // ============================================================================
  // EDIT NAME
  // ============================================================================

  const openEditNameModal = () => {
    logger.info('Opening edit name modal', {
      currentName: profile?.name,
    });
    
    setNewName(profile?.name || '');
    setEditNameModalVisible(true);
  };

  const closeEditNameModal = () => {
    logger.debug('Closing edit name modal', {
      nameChanged: newName !== profile?.name,
    });
    
    setEditNameModalVisible(false);
    setNewName('');
  };

  const handleSaveName = () => {
    if (!user?.uid || !newName.trim()) {
      logger.warn('Invalid name save attempt', {
        hasUserId: !!user?.uid,
        nameLength: newName.trim().length,
      });
      
      Alert.alert('Error', 'Please enter a valid name');
      return;
    }

    logger.info('Saving name change', {
      userId: user.uid,
      oldName: profile?.name,
      newName: newName.trim(),
    });

    logger.time('save-name');

    updateProfile(
      { userId: user.uid, updates: { name: newName.trim() } },
      {
        onSuccess: () => {
          logger.timeEnd('save-name');
          logger.success('Name updated successfully', {
            userId: user.uid,
            newName: newName.trim(),
          });
          
          closeEditNameModal();
          Alert.alert('Success!', 'Name changed successfully!');
        },
        onError: (error) => {
          logger.timeEnd('save-name');
          logger.error('Failed to update name', error as Error, {
            userId: user.uid,
          });
          
          Alert.alert('Error', 'Failed to update name. Please try again.');
        },
      }
    );
  };

  // ============================================================================
  // SIGN OUT
  // ============================================================================

  const handleSignOut = () => {
    logger.info('Sign out initiated', {
      userId: user?.uid,
    });

    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { 
          text: 'Cancel', 
          style: 'cancel',
          onPress: () => {
            logger.debug('Sign out cancelled');
          },
        },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => {
            logger.info('User confirmed sign out');
            
            signOut();
            router.replace('/');
            
            logger.success('User signed out', {
              userId: user?.uid,
            });
            
            Alert.alert('Signed out successfully');
          },
        },
      ]
    );
  };

  // ============================================================================
  // DELETE ACCOUNT
  // ============================================================================

  const openDeleteModal = () => {
    setDeleteError(null);
    setDeleteNotice(null);
    setDeleteModalVisible(true);
  };

  const closeDeleteModal = () => setDeleteModalVisible(false);

  const handleDeleteAccount = async (password: string) => {
    const userId = user?.uid;
    setIsDeleting(true);
    setDeleteError(null);
    setDeleteNotice(null);

    try {
      await deleteAccount(password);

      // The login is gone, so there is nothing to sign out of: clear local state.
      setDeleteModalVisible(false);
      setUser(null);
      if (userId) {
        queryClient.removeQueries({ predicate: ({ queryKey }) => queryKey.includes(userId) });
      }
      router.replace('/');
      Toast.show({ type: 'success', text1: 'Your account has been deleted' });
    } catch (error) {
      logger.error('Failed to delete account', error as Error);
      setDeleteError(getDeleteAccountMessage(error));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleForgotPassword = async () => {
    setDeleteError(null);
    setDeleteNotice(null);

    try {
      const email = await sendOwnPasswordReset();
      setDeleteNotice(`We sent a reset link to ${email}. Set a new password, then enter it here.`);
    } catch (error) {
      logger.error('Failed to send password reset', error as Error);
      setDeleteError('The reset email could not be sent. Please try again.');
    }
  };

  return {
    // State
    user,
    profile,
    isAuthenticated,
    isLoading,
    isUpdating,
    isEditNameModalVisible,
    isSignUpModalVisible,
    newName,
    isDeleteModalVisible,
    isDeleting,
    deleteError,
    deleteNotice,

    // Actions
    setNewName,
    openEditNameModal,
    closeEditNameModal,
    handleSaveName,
    handleSignOut,
    openDeleteModal,
    closeDeleteModal,
    handleDeleteAccount,
    handleForgotPassword,
    setSignUpModalVisible,
  };
}