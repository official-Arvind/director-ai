import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  Profile,
  Character,
  Story,
  LegacyMessage,
  StageScene,
  StoryBeat,
  ToolCallLog,
} from './types';
import type { ComicBook } from './comicTypes';

export type { Profile, Character, Story, LegacyMessage as Message, ComicBook };

interface DirectorDB extends DBSchema {
  profile: {
    key: string;
    value: Profile;
  };
  characters: {
    key: string;
    value: Character;
  };
  stories: {
    key: string;
    value: Story;
  };
  messages: {
    key: string;
    value: LegacyMessage;
    indexes: { 'by-story': string };
  };
  scenes: {
    key: string;
    value: StageScene & { storyId: string };
    indexes: { 'by-story': string };
  };
  beats: {
    key: string;
    value: StoryBeat;
    indexes: { 'by-story': string };
  };
  toolLogs: {
    key: string;
    value: ToolCallLog;
    indexes: { 'by-story': string };
  };
  comics: {
    key: string;
    value: ComicBook;
  };
}

let dbPromise: Promise<IDBPDatabase<DirectorDB>>;

export function initDB() {
  if (!dbPromise) {
    dbPromise = openDB<DirectorDB>('director-ai-db', 3, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('profile')) {
          db.createObjectStore('profile', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('characters')) {
          db.createObjectStore('characters', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('stories')) {
          db.createObjectStore('stories', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('messages')) {
          const msgStore = db.createObjectStore('messages', { keyPath: 'id' });
          msgStore.createIndex('by-story', 'storyId');
        }
        if (!db.objectStoreNames.contains('scenes')) {
          const sceneStore = db.createObjectStore('scenes', { keyPath: 'id' });
          sceneStore.createIndex('by-story', 'storyId');
        }
        if (!db.objectStoreNames.contains('beats')) {
          const beatStore = db.createObjectStore('beats', { keyPath: 'id' });
          beatStore.createIndex('by-story', 'storyId');
        }
        if (!db.objectStoreNames.contains('toolLogs')) {
          const logStore = db.createObjectStore('toolLogs', { keyPath: 'id' });
          logStore.createIndex('by-story', 'storyId');
        }
        if (!db.objectStoreNames.contains('comics')) {
          db.createObjectStore('comics', { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

export async function getProfile(): Promise<Profile | undefined> {
  const db = await initDB();
  return db.get('profile', 'default');
}

export async function saveProfile(profile: Profile) {
  const db = await initDB();
  await db.put('profile', profile);
}

export async function getCharacters(): Promise<Character[]> {
  const db = await initDB();
  const list = await db.getAll('characters');
  return list.sort((a, b) => a.createdAt - b.createdAt);
}

export async function saveCharacter(character: Character) {
  const db = await initDB();
  await db.put('characters', character);
}

export async function deleteCharacter(id: string) {
  const db = await initDB();
  await db.delete('characters', id);
}

export async function getStories(): Promise<Story[]> {
  const db = await initDB();
  return db.getAll('stories');
}

export async function getStory(id: string): Promise<Story | undefined> {
  const db = await initDB();
  return db.get('stories', id);
}

export async function saveStory(story: Story) {
  const db = await initDB();
  await db.put('stories', story);
}

export async function deleteStory(id: string) {
  const db = await initDB();
  const tx = db.transaction(['stories', 'scenes', 'beats', 'toolLogs', 'messages'], 'readwrite');
  await tx.objectStore('stories').delete(id);

  const sceneKeys = await tx.objectStore('scenes').index('by-story').getAllKeys(id);
  for (const k of sceneKeys) await tx.objectStore('scenes').delete(k);

  const beatKeys = await tx.objectStore('beats').index('by-story').getAllKeys(id);
  for (const k of beatKeys) await tx.objectStore('beats').delete(k);

  const logKeys = await tx.objectStore('toolLogs').index('by-story').getAllKeys(id);
  for (const k of logKeys) await tx.objectStore('toolLogs').delete(k);

  const msgKeys = await tx.objectStore('messages').index('by-story').getAllKeys(id);
  for (const k of msgKeys) await tx.objectStore('messages').delete(k);

  await tx.done;
}

export async function getMessages(storyId: string): Promise<LegacyMessage[]> {
  const db = await initDB();
  return db.getAllFromIndex('messages', 'by-story', storyId);
}

export async function saveMessage(message: LegacyMessage) {
  const db = await initDB();
  await db.put('messages', message);
}

export async function getScenes(storyId: string): Promise<(StageScene & { storyId: string })[]> {
  const db = await initDB();
  const scenes = await db.getAllFromIndex('scenes', 'by-story', storyId);
  return scenes.sort((a, b) => a.createdAt - b.createdAt);
}

export async function saveScene(storyId: string, scene: StageScene) {
  const db = await initDB();
  await db.put('scenes', { ...scene, storyId });
}

export async function saveScenesBatch(storyId: string, scenes: StageScene[]) {
  if (scenes.length === 0) return;
  const db = await initDB();
  const tx = db.transaction('scenes', 'readwrite');
  for (const scene of scenes) {
    await tx.store.put({ ...scene, storyId });
  }
  await tx.done;
}

export async function getBeats(storyId: string): Promise<StoryBeat[]> {
  const db = await initDB();
  const beats = await db.getAllFromIndex('beats', 'by-story', storyId);
  return beats.sort((a, b) => a.order - b.order || a.timestamp - b.timestamp);
}

export async function saveBeat(beat: StoryBeat) {
  const db = await initDB();
  await db.put('beats', beat);
}

export async function saveBeatsBatch(beats: StoryBeat[]) {
  if (beats.length === 0) return;
  const db = await initDB();
  const tx = db.transaction('beats', 'readwrite');
  for (const beat of beats) {
    await tx.store.put(beat);
  }
  await tx.done;
}

export async function deleteBeat(id: string) {
  const db = await initDB();
  await db.delete('beats', id);
}

export async function getToolLogs(storyId: string): Promise<ToolCallLog[]> {
  const db = await initDB();
  const logs = await db.getAllFromIndex('toolLogs', 'by-story', storyId);
  return logs.sort((a, b) => a.apiCallNumber - b.apiCallNumber || a.sequence - b.sequence);
}

export async function saveToolLogsBatch(logs: ToolCallLog[]) {
  if (logs.length === 0) return;
  const db = await initDB();
  const tx = db.transaction('toolLogs', 'readwrite');
  for (const log of logs) {
    await tx.store.put(log);
  }
  await tx.done;
}

export async function getComics(): Promise<ComicBook[]> {
  const db = await initDB();
  const list = await db.getAll('comics');
  return list.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function getComic(id: string): Promise<ComicBook | undefined> {
  const db = await initDB();
  return db.get('comics', id);
}

export async function saveComic(comic: ComicBook) {
  const db = await initDB();
  await db.put('comics', comic);
}

export async function deleteComic(id: string) {
  const db = await initDB();
  await db.delete('comics', id);
}
