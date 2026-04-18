// src/services/contactService.js
import { ref, set, push, get, remove, update } from 'firebase/database';
import { database } from '../firebase/client';

/**
 * Add a new emergency contact
 */
export const addContact = async (userId, contactData) => {
  try {
    const contactsRef = ref(database, `users/${userId}/contacts`);
    const newContactRef = push(contactsRef);
    
    await set(newContactRef, {
      name: contactData.name,
      email: contactData.email,
      createdAt: Date.now()
    });
    
    console.log('Contact added successfully');
    return newContactRef.key;
  } catch (error) {
    console.error('Error adding contact:', error);
    throw error;
  }
};

/**
 * Get all emergency contacts
 */
export const getContacts = async (userId) => {
  try {
    const contactsRef = ref(database, `users/${userId}/contacts`);
    const snapshot = await get(contactsRef);
    
    if (snapshot.exists()) {
      const contactsObj = snapshot.val();
      return Object.keys(contactsObj).map(key => ({
        id: key,
        ...contactsObj[key]
      }));
    } else {
      return [];
    }
  } catch (error) {
    console.error('Error fetching contacts:', error);
    throw error;
  }
};

/**
 * Delete a contact
 */
export const deleteContact = async (userId, contactId) => {
  try {
    const contactRef = ref(database, `users/${userId}/contacts/${contactId}`);
    await remove(contactRef);
    console.log('Contact deleted successfully');
  } catch (error) {
    console.error('Error deleting contact:', error);
    throw error;
  }
};

/**
 * Update a contact
 */
export const updateContact = async (userId, contactId, updateData) => {
  try {
    const contactRef = ref(database, `users/${userId}/contacts/${contactId}`);
    await update(contactRef, {
      ...updateData,
      updatedAt: Date.now()
    });
    console.log('Contact updated successfully');
  } catch (error) {
    console.error('Error updating contact:', error);
    throw error;
  }
};