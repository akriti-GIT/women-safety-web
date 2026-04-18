// src/pages/EmergencyContacts.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/useAuth';
import { addContact, getContacts, deleteContact } from '../services/contactService';

function EmergencyContacts() {
  const { user } = useAuth();
  const [contacts, setContacts] = useState([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      loadContacts();
    }
  }, [user]);

  const loadContacts = async () => {
    try {
      setLoading(true);
      const fetchedContacts = await getContacts(user.uid);
      setContacts(fetchedContacts);
      setError('');
    } catch (err) {
      setError('Failed to load contacts: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddContact = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!name.trim() || !email.trim()) {
      setError('Please fill in all fields');
      return;
    }
    
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return;
    }
    
    try {
      setLoading(true);
      await addContact(user.uid, { name: name.trim(), email: email.trim() });
      
      setName('');
      setEmail('');
      setSuccess('Contact added successfully!');
      
      await loadContacts();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to add contact: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteContact = async (contactId, contactName) => {
    if (!window.confirm(`Are you sure you want to delete ${contactName}?`)) {
      return;
    }
    
    try {
      setLoading(true);
      await deleteContact(user.uid, contactId);
      setSuccess('Contact deleted successfully!');
      await loadContacts();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to delete contact: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto p-6 text-center">
        <h1 className="text-3xl font-bold text-purple-900 mb-4">
          Emergency Contacts
        </h1>
        <p className="text-gray-600">Please log in to manage your emergency contacts.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-purple-900 mb-2">
        Emergency Contacts
      </h1>
      
      <p className="text-gray-600 mb-6">
        These contacts will receive SOS email alerts when you trigger an emergency.
      </p>

      {/* Success Message */}
      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          ✅ {success}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          ❌ {error}
        </div>
      )}

      {/* Add Contact Form */}
      <form onSubmit={handleAddContact} className="bg-purple-900 p-6 rounded-lg shadow-lg mb-6">
        <h2 className="text-xl font-semibold text-white mb-4">Add New Contact</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-white mb-2 font-medium">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter contact name"
              className="w-full px-4 py-2 rounded bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-400"
              disabled={loading}
              required
            />
          </div>
          
          <div>
            <label className="block text-white mb-2 font-medium">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contact@example.com"
              className="w-full px-4 py-2 rounded bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-400"
              disabled={loading}
              required
            />
          </div>
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="bg-white text-purple-900 px-6 py-2 rounded font-semibold hover:bg-gray-100 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? '⏳ Adding...' : '➕ Add Contact'}
        </button>
      </form>

      {/* Contacts List */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="bg-gray-50 p-4 border-b">
          <h2 className="text-xl font-semibold text-gray-900">
            Your Emergency Contacts ({contacts.length})
          </h2>
        </div>
        
        {loading && contacts.length === 0 ? (
          <p className="p-8 text-center text-gray-500">Loading contacts...</p>
        ) : contacts.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <p className="mb-2">📋 No contacts added yet</p>
            <p className="text-sm">Add your first emergency contact above to get started.</p>
          </div>
        ) : (
          <ul className="divide-y">
            {contacts.map((contact) => (
              <li 
                key={contact.id} 
                className="p-4 flex justify-between items-center hover:bg-gray-50 transition"
              >
                <div>
                  <p className="font-semibold text-gray-900">👤 {contact.name}</p>
                  <p className="text-gray-600 text-sm">📧 {contact.email}</p>
                  <p className="text-gray-400 text-xs mt-1">
                    Added: {new Date(contact.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => handleDeleteContact(contact.id, contact.name)}
                  disabled={loading}
                  className="text-red-600 hover:text-red-800 font-semibold px-4 py-2 rounded hover:bg-red-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  🗑️ Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Info Box */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">ℹ️ How it works:</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• When you press the SOS button, all contacts will receive an email alert</li>
          <li>• The email includes your location (if available) and timestamp</li>
          <li>• Make sure to add trusted contacts who can respond quickly</li>
          <li>• You can add multiple contacts for better coverage</li>
        </ul>
      </div>
    </div>
  );
}

export default EmergencyContacts;