import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { duration } from '../lib/format';
import type { Video, VideoPart } from '../types';
import { C, Icon } from './ui';

const ROW_HEIGHT = 84;

export function EpisodePicker({
  video,
  parts,
  partIndex,
  fullscreen,
  onSelect,
  onClose,
}: {
  video: Video;
  parts: VideoPart[];
  partIndex: number;
  fullscreen: boolean;
  onSelect: (index: number) => void;
  onClose: () => void;
}) {
  return (
    <View style={s.overlay} accessibilityViewIsModal testID="episode-picker">
      <Pressable
        style={StyleSheet.absoluteFill}
        accessibilityLabel="收起选集"
        accessibilityRole="button"
        onPress={onClose}
      />
      <View style={[s.panel, fullscreen ? s.drawer : s.sheet]}>
        <View style={s.header}>
          {!!video.cover && (
            <View style={s.cover}>
              <Image source={{ uri: video.cover }} style={StyleSheet.absoluteFill} />
              {video.duration > 0 && <Text style={s.length}>{duration(video.duration)}</Text>}
            </View>
          )}
          <View style={s.info}>
            <Text numberOfLines={2} style={s.title}>
              {video.title}
            </Text>
            <Text numberOfLines={1} style={s.author}>
              UP 主 · {video.author}
            </Text>
          </View>
          <Pressable
            style={s.close}
            accessibilityRole="button"
            accessibilityLabel="关闭选集"
            onPress={onClose}
          >
            <Icon name="close" size={22} color="#D5D8DF" />
          </Pressable>
        </View>
        <View style={s.summary}>
          <Text style={s.heading}>选集</Text>
          <Text style={s.count}>
            <Text style={s.accent}>{partIndex + 1}</Text> / {parts.length}
          </Text>
        </View>
        <FlatList
          style={s.list}
          data={parts}
          extraData={partIndex}
          keyExtractor={(item) => String(item.cid)}
          numColumns={2}
          initialScrollIndex={Math.max(0, Math.floor(partIndex / 2) - 1)}
          getItemLayout={(_, index) => ({ length: ROW_HEIGHT, offset: ROW_HEIGHT * index, index })}
          renderItem={({ item, index }) => {
            const active = index === partIndex;
            return (
              <View style={s.cell}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`选集 P${item.page} ${item.part}`}
                  accessibilityState={{ selected: active }}
                  onPress={() => onSelect(index)}
                  style={({ pressed }) => [s.card, active && s.active, pressed && s.pressed]}
                >
                  <View style={s.meta}>
                    {active && <Icon name="stats-chart" color={C.pink} size={13} />}
                    <Text style={[s.page, active && s.accent]}>P{item.page}</Text>
                    {item.duration > 0 && <Text style={s.time}>{duration(item.duration)}</Text>}
                  </View>
                  <Text numberOfLines={2} style={[s.label, active && s.accent]}>
                    {item.part}
                  </Text>
                </Pressable>
              </View>
            );
          }}
        />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, backgroundColor: '#00000042', justifyContent: 'flex-end' },
  panel: { backgroundColor: '#0F1219F7', paddingHorizontal: 10, paddingTop: 12 },
  drawer: { alignSelf: 'flex-end', width: '40%', minWidth: 300, maxWidth: 440, height: '100%' },
  sheet: { height: '68%', borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 5 },
  cover: {
    width: '32%',
    maxWidth: 120,
    aspectRatio: 16 / 9,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: '#242A36',
  },
  length: {
    position: 'absolute',
    bottom: 3,
    right: 3,
    fontSize: 10,
    color: 'white',
    paddingHorizontal: 3,
    backgroundColor: '#000A',
    borderRadius: 3,
  },
  info: { flex: 1 },
  title: { fontSize: 14, lineHeight: 19, fontWeight: '600', color: '#F5F6FA' },
  author: { fontSize: 11, marginTop: 4, color: '#A0A7B9' },
  close: { width: 40, height: 44, alignItems: 'center', justifyContent: 'center' },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 5,
    paddingVertical: 12,
  },
  heading: { fontSize: 14, fontWeight: '600', color: '#F5F6FA' },
  count: { color: '#A0A7B9', fontSize: 12, fontVariant: ['tabular-nums'] },
  list: { flex: 1 },
  cell: { width: '50%', height: ROW_HEIGHT, paddingHorizontal: 4, paddingBottom: 8 },
  card: {
    flex: 1,
    paddingHorizontal: 10,
    paddingVertical: 9,
    backgroundColor: '#FFFFFF10',
    borderRadius: 8,
  },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 },
  page: { color: '#ACB4C7', fontSize: 11, fontWeight: '600' },
  time: { color: '#A0A7B9', fontSize: 11, marginLeft: 'auto' },
  label: { color: '#E4E7EF', fontSize: 13, lineHeight: 18 },
  active: { backgroundColor: '#F36A9124' },
  accent: { color: C.pink },
  pressed: { opacity: 0.65 },
});
