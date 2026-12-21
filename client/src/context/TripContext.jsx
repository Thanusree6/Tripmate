import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

const TripContext = createContext(null);

function defaultStartDate() {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().slice(0, 10);
}

function defaultEndDate() {
  const d = new Date();
  d.setDate(d.getDate() + 10);
  return d.toISOString().slice(0, 10);
}

export function TripProvider({ children }) {
  const { user } = useAuth();

  const [form, setForm] = useState({
    destination: '',
    startDate: defaultStartDate(),
    endDate: defaultEndDate(),
    budget: '25000',
    travelers: 2,
    dietaryPreference: 'both',
    preferences: '',
  });

  const [language, setLanguage] = useState('en');
  const [activeTrip, setActiveTrip] = useState(null);
  const [tripMeta, setTripMeta] = useState(null);
  const [selectedDay, setSelectedDay] = useState(0); // 0 = All days
  const [savedTrips, setSavedTrips] = useState([]);
  const [savedPlaces, setSavedPlaces] = useState([]);
  const [systemStatus, setSystemStatus] = useState({ aiMode: 'demo', dbMode: 'mysql', mapsMode: 'osm' });

  const [isGenerating, setIsGenerating] = useState(false);
  const [isModifying, setIsModifying] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const [conversation, setConversation] = useState([
    {
      role: 'assistant',
      text: 'Hi! Tap the mic and say something like "Plan 5 days in Goa under 30,000 from Jan 10 for 2 people". I support English, Telugu, and Hindi!',
    },
  ]);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 3400 ? null : prev));
    }, 3600);
  }, []);

  useEffect(() => {
    api
      .health()
      .then((data) => {
        setSystemStatus({
          aiMode: data.aiMode || 'demo',
          dbMode: data.dbMode || 'mysql',
          mapsMode: data.mapsMode || 'osm',
        });
      })
      .catch(() => {});
  }, []);

  const refreshSavedData = useCallback(async () => {
    if (!user) {
      setSavedTrips([]);
      setSavedPlaces([]);
      return;
    }
    try {
      const [tripsRes, placesRes] = await Promise.all([
        api.listTrips(),
        api.listSavedPlaces(),
      ]);
      setSavedTrips(tripsRes.trips || []);
      setSavedPlaces(placesRes.places || []);
    } catch {
      // keep existing state
    }
  }, [user]);

  useEffect(() => {
    refreshSavedData();
  }, [refreshSavedData]);

  const generateTrip = useCallback(
    async (overrideForm) => {
      const target = overrideForm || form;
      setIsGenerating(true);
      try {
        const res = await api.generateTrip({
          destination: target.destination,
          startDate: target.startDate,
          endDate: target.endDate,
          budget: Number(target.budget),
          travelers: Number(target.travelers),
          dietaryPreference: target.dietaryPreference || 'both',
          preferences: target.preferences || '',
          language,
        });
        setActiveTrip(res.trip);
        setTripMeta(res.meta || null);
        setSelectedDay(0);
        showToast(`Created your ${res.trip.numDays}-day ${res.trip.destination} itinerary!`, 'success');
        return res.trip;
      } catch (err) {
        showToast(err.message, 'error');
        throw err;
      } finally {
        setIsGenerating(false);
      }
    },
    [form, language, showToast]
  );

  const modifyActiveTrip = useCallback(
    async (instruction) => {
      if (!activeTrip) return null;
      setIsModifying(true);
      try {
        const res = await api.modifyTrip({
          instruction,
          language,
          trip: activeTrip,
        });
        setActiveTrip(res.trip);
        setTripMeta(res.meta || null);
        showToast(res.message || 'Itinerary updated!', 'success');
        return res;
      } catch (err) {
        showToast(err.message, 'error');
        throw err;
      } finally {
        setIsModifying(false);
      }
    },
    [activeTrip, language, showToast]
  );

  const saveActiveTrip = useCallback(async () => {
    if (!activeTrip) return null;
    setIsSaving(true);
    try {
      let res;
      if (activeTrip.id) {
        res = await api.updateTrip(activeTrip.id, activeTrip);
        showToast('Trip changes saved!', 'success');
      } else {
        res = await api.createTrip(activeTrip);
        showToast('Trip saved to My Trips!', 'success');
      }
      setActiveTrip(res.trip);
      await refreshSavedData();
      return res.trip;
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    } finally {
      setIsSaving(false);
    }
  }, [activeTrip, refreshSavedData, showToast]);

  const deleteSavedTrip = useCallback(
    async (id) => {
      try {
        await api.deleteTrip(id);
        setSavedTrips((prev) => prev.filter((t) => t.id !== id));
        if (activeTrip?.id === id) {
          setActiveTrip((prev) => (prev ? { ...prev, id: undefined } : null));
        }
        showToast('Trip deleted.', 'info');
      } catch (err) {
        showToast(err.message, 'error');
      }
    },
    [activeTrip, showToast]
  );

  const bookmarkPlace = useCallback(
    async (item) => {
      if (!activeTrip) return;
      try {
        const res = await api.savePlace({
          tripId: activeTrip.id || null,
          name: item.name,
          category: item.itemType || 'attraction',
          destination: activeTrip.destination,
          address: item.address || '',
          lat: item.lat ?? null,
          lng: item.lng ?? null,
          rating: item.rating ?? null,
          priceRange: item.priceRange || '',
          timings: item.timings || '',
          notes: item.description || '',
        });
        setSavedPlaces((prev) => [res.place, ...prev]);
        showToast(`Saved "${item.name}" to your places.`, 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    },
    [activeTrip, showToast]
  );

  const removeSavedPlace = useCallback(
    async (id) => {
      try {
        await api.deleteSavedPlace(id);
        setSavedPlaces((prev) => prev.filter((p) => p.id !== id));
        showToast('Removed from saved places.', 'info');
      } catch (err) {
        showToast(err.message, 'error');
      }
    },
    [showToast]
  );

  return (
    <TripContext.Provider
      value={{
        form,
        setForm,
        language,
        setLanguage,
        activeTrip,
        setActiveTrip,
        tripMeta,
        selectedDay,
        setSelectedDay,
        savedTrips,
        savedPlaces,
        systemStatus,
        isGenerating,
        isModifying,
        isSaving,
        voiceOpen,
        setVoiceOpen,
        toast,
        showToast,
        conversation,
        setConversation,
        generateTrip,
        modifyActiveTrip,
        saveActiveTrip,
        deleteSavedTrip,
        bookmarkPlace,
        removeSavedPlace,
        refreshSavedData,
      }}
    >
      {children}
    </TripContext.Provider>
  );
}

export function useTrip() {
  const ctx = useContext(TripContext);
  if (!ctx) throw new Error('useTrip must be used inside TripProvider');
  return ctx;
}
