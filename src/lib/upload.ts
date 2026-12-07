// Picking photos (camera / gallery) and uploading them to Supabase Storage.
import { Alert, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from './supabase';

export type Picked = { uri: string; mimeType?: string };

async function launch(source: 'camera' | 'library'): Promise<Picked | null> {
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.6, allowsEditing: false };
  if (source === 'camera' && Platform.OS !== 'web') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Camera permission needed', 'Please allow camera access in your phone Settings → Expo Go / GoWheels.');
      return null;
    }
  }
  const res = source === 'camera' && Platform.OS !== 'web' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  if (res.canceled || !res.assets?.length) return null;
  const a = res.assets[0];
  return { uri: a.uri, mimeType: a.mimeType ?? undefined };
}

/** Asks "Camera or Gallery?" and returns the chosen photo (or null if cancelled). */
export function chooseImage(title = 'Add photo'): Promise<Picked | null> {
  if (Platform.OS === 'web') return launch('library');
  return new Promise((resolve) => {
    Alert.alert(title, undefined, [
      { text: 'Take photo', onPress: () => launch('camera').then(resolve, () => resolve(null)) },
      { text: 'Choose from gallery', onPress: () => launch('library').then(resolve, () => resolve(null)) },
      { text: 'Cancel', style: 'cancel', onPress: () => resolve(null) },
    ], { cancelable: true, onDismiss: () => resolve(null) });
  });
}

export function pickFrom(source: 'camera' | 'library') {
  return launch(source);
}

const extFor = (mime: string) => (mime.includes('png') ? 'png' : mime.includes('webp') ? 'webp' : mime.includes('heic') ? 'heic' : mime.includes('pdf') ? 'pdf' : 'jpg');

/** Uploads a local photo. Returns the stored path (inside the bucket). */
export async function uploadImage(bucket: 'vehicle-photos' | 'documents', pathNoExt: string, file: Picked): Promise<string> {
  const res = await fetch(file.uri);
  const body = await res.arrayBuffer();
  const contentType = file.mimeType || res.headers.get('content-type') || 'image/jpeg';
  const path = `${pathNoExt}.${extFor(contentType)}`;
  const { error } = await supabase.storage.from(bucket).upload(path, body, { contentType, upsert: true });
  if (error) throw new Error(/row-level security|Unauthorized/i.test(error.message) ? 'Upload not allowed — did you run storage.sql in Supabase?' : /Bucket not found/i.test(error.message) ? 'Storage not set up yet — run supabase/storage.sql in Supabase.' : error.message);
  return path;
}

export function publicUrl(path: string) {
  return supabase.storage.from('vehicle-photos').getPublicUrl(path).data.publicUrl;
}

/** Temporary link (1 hour) to view a private document. */
export async function documentUrl(path: string): Promise<string | null> {
  const { data } = await supabase.storage.from('documents').createSignedUrl(path, 3600);
  return data?.signedUrl ?? null;
}
