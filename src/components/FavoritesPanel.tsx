import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { Lang, Strings } from '../i18n';
import { Celebrity, FavoriteCelebrity } from '../types';
import { CelebrityCard } from './CelebrityCard';
import { CelebrityDetail } from './CelebrityDetail';

type Props = {
  lang: Lang;
  t: Strings;
  ready: boolean;
  favorites: FavoriteCelebrity[];
  isFavorite: (pageid: number) => boolean;
  onToggleFavorite: (celebrity: Celebrity) => void;
  onDetailLoaded: (celebrity: Celebrity) => void;
  onEditInterests?: () => void;
};

export function FavoritesPanel({
  lang,
  t,
  ready,
  favorites,
  isFavorite,
  onToggleFavorite,
  onDetailLoaded,
  onEditInterests,
}: Props) {
  const [selected, setSelected] = useState<Celebrity | null>(null);

  const interestsLink =
    onEditInterests ? (
      <Pressable style={styles.interestsRow} onPress={onEditInterests}>
        <Text style={styles.interestsText}>{t.interestsEditButton}</Text>
      </Pressable>
    ) : null;

  if (!ready) {
    return (
      <View style={styles.root}>
        <View style={styles.centered}>
          <ActivityIndicator color="#1A73E8" />
        </View>
        {interestsLink}
      </View>
    );
  }

  if (favorites.length === 0) {
    return (
      <View style={styles.root}>
        <View style={styles.centered}>
          <Text style={styles.emptyText}>{t.favoritesEmpty}</Text>
        </View>
        {interestsLink}
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <FlatList
        data={favorites}
        keyExtractor={(item) => String(item.pageid)}
        contentContainerStyle={styles.listContent}
        ListFooterComponent={interestsLink ?? undefined}
        renderItem={({ item }) => (
          <CelebrityCard item={item} favorited onPress={() => setSelected(item)} />
        )}
      />
      <CelebrityDetail
        celebrity={selected}
        lang={lang}
        t={t}
        isFavorite={selected ? isFavorite(selected.pageid) : false}
        onToggleFavorite={onToggleFavorite}
        onDetailLoaded={onDetailLoaded}
        onClose={() => setSelected(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#5F6368',
    textAlign: 'center',
  },
  listContent: {
    padding: 16,
    paddingBottom: 8,
  },
  interestsRow: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  interestsText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A73E8',
  },
});