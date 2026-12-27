<template>
  <el-dialog
    v-model="visible"
    :title="dialogTitle"
    width="90%"
    style="max-width: 800px"
    :close-on-click-modal="false"
    top="8vh"
  >
    <div class="moment-editor">
      <!-- 功能工具栏 -->
      <div class="toolbar">
        <!-- 链接按钮 -->
        <el-button
          :type="formData.content.link?.url ? 'primary' : 'default'"
          :icon="Link"
          circle
          @click="linkDialogVisible = true"
        />

        <!-- 图片按钮 -->
        <el-button
          :type="imageItems.length ? 'primary' : 'default'"
          :icon="Picture"
          circle
          @click="imageDialogVisible = true"
        />

        <!-- 音乐按钮 -->
        <el-button
          :type="formData.content.music?.id ? 'primary' : 'default'"
          :icon="Headset"
          circle
          @click="musicDialogVisible = true"
        />

        <!-- 视频按钮 -->
        <el-button
          :type="videoItem ? 'primary' : 'default'"
          :icon="VideoPlay"
          circle
          @click="videoDialogVisible = true"
        />

        <!-- 音频按钮 -->
        <el-button
          :type="audioItem ? 'primary' : 'default'"
          :icon="Microphone"
          circle
          @click="audioDialogVisible = true"
        />
      </div>

      <!-- 文本输入区域 -->
      <div class="content-area">
        <el-input
          v-model="formData.content.text"
          type="textarea"
          :placeholder="t('momentForm.contentPlaceholder')"
          :rows="6"
          maxlength="1000"
          show-word-limit
          resize="none"
        />
      </div>

      <!-- 图片预览区域 -->
      <div v-if="imageItems.length" class="images-preview">
        <div v-for="(item, index) in imageItems" :key="item.id" class="image-item">
          <img :src="item.url" @error="handleImageError" />
          <el-button size="small" circle text @click="removeImage(index)">
            <el-icon>
              <Close />
            </el-icon>
          </el-button>
        </div>
      </div>

      <!-- 其他内容预览区域 -->
      <div v-if="otherContentPreviews.length" class="content-preview">
        <div
          v-for="preview in otherContentPreviews"
          :key="preview.type"
          :class="[`${preview.type}-preview`, preview.type === 'video' ? 'video-preview' : '']"
        >
          <!-- 链接类型：显示图标、标题和URL -->
          <template v-if="preview.type === 'link'">
            <div class="content-icon">
              <img
                v-if="preview.favicon"
                :src="preview.favicon"
                :alt="t('momentForm.faviconLabel')"
                class="favicon-icon"
              />
            </div>
            <div class="content-info">
              <div class="preview-title">{{ preview.title }}</div>
              <div class="preview-url">{{ preview.url }}</div>
            </div>
            <el-button size="small" text @click="removeContent(preview.type)">
              <el-icon>
                <Close />
              </el-icon>
            </el-button>
          </template>
          <!-- 音乐类型：显示封面、歌名和艺术家 -->
          <template v-else-if="preview.type === 'music'">
            <div class="content-icon">
              <img
                v-if="preview.cover"
                :src="preview.cover"
                :alt="t('momentForm.musicCoverAlt')"
                class="music-cover"
              />
              <div v-else class="music-cover-placeholder">
                <el-icon>
                  <Headset />
                </el-icon>
              </div>
            </div>
            <div class="content-info">
              <div class="preview-title">
                {{ preview.title }}
                <el-tag size="small" style="margin-left: 8px">{{ preview.musicType }}</el-tag>
              </div>
              <div class="preview-artist">{{ preview.artist }}</div>
            </div>
            <el-button size="small" text @click="removeContent(preview.type)">
              <el-icon>
                <Close />
              </el-icon>
            </el-button>
          </template>
          <!-- 视频类型：使用iframe显示网络视频，使用video标签显示本地视频 -->
          <template v-else-if="preview.type === 'video'">
            <!-- 网络视频预览（iframe） -->
            <div class="video-preview-container" v-if="!preview.isLocal && preview.url">
              <iframe
                :src="preview.url"
                frameborder="0"
                scrolling="no"
                allowfullscreen
                allow="
                  accelerometer;
                  autoplay;
                  clipboard-write;
                  encrypted-media;
                  gyroscope;
                  picture-in-picture;
                "
                class="video-iframe"
              ></iframe>
            </div>
            <!-- 本地视频预览（video标签） -->
            <div class="video-local-preview-container" v-else-if="preview.isLocal && preview.url">
              <video :src="preview.url" controls class="video-local"></video>
            </div>
            <el-button size="small" text @click="removeContent(preview.type)">
              <el-icon>
                <Close />
              </el-icon>
            </el-button>
          </template>
          <!-- 音频类型：使用audio标签显示 -->
          <template v-else-if="preview.type === 'audio'">
            <div class="content-icon">
              <div class="audio-cover-placeholder">
                <el-icon>
                  <Microphone />
                </el-icon>
              </div>
            </div>
            <div class="content-info">
              <audio :src="preview.url" controls class="audio-player"></audio>
            </div>
            <el-button size="small" text @click="removeContent(preview.type)">
              <el-icon>
                <Close />
              </el-icon>
            </el-button>
          </template>
          <!-- 其他类型 -->
          <template v-else>
            <div class="content-info">
              {{ preview.text }}
            </div>
            <el-button size="small" text @click="removeContent(preview.type)">
              <el-icon>
                <Close />
              </el-icon>
            </el-button>
          </template>
        </div>
      </div>

      <!-- 底部工具栏 -->
      <div class="bottom-toolbar">
        <!-- 位置按钮 -->
        <el-button
          :type="formData.content.location ? 'primary' : 'default'"
          :icon="Location"
          text
          @click="locationDialogVisible = true"
        >
          {{ formData.content.location || t('momentForm.locationLabel') }}
        </el-button>

        <!-- 标签按钮 -->
        <el-button
          :type="formData.content.tags ? 'primary' : 'default'"
          :icon="PriceTag"
          text
          @click="tagDialogVisible = true"
        >
          {{ formData.content.tags || t('momentForm.tagsLabel') }}
        </el-button>

        <!-- 发布时间按钮 -->
        <el-button
          :type="publishTime ? 'primary' : 'default'"
          :icon="Timer"
          text
          @click="timeDialogVisible = true"
        >
          {{ publishTime ? formatTime(publishTime) : t('momentForm.publishTimeLabel') }}
        </el-button>

        <div class="publish-status">
          <el-radio-group v-model="formData.is_publish" size="small">
            <el-radio-button :value="false">{{ t('momentForm.draft') }}</el-radio-button>
            <el-radio-button :value="true">{{ t('momentForm.publish') }}</el-radio-button>
          </el-radio-group>
        </div>
      </div>
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleCancel">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
          {{ formData.is_publish ? t('momentForm.publish') : t('momentForm.save') }}
        </el-button>
      </span>
    </template>
  </el-dialog>

  <!-- 链接Dialog -->
  <el-dialog
    v-model="linkDialogVisible"
    :title="t('momentForm.linkDialogTitle')"
    width="90%"
    style="max-width: 400px"
  >
    <div class="link-form">
      <div style="display: flex; gap: 8px; margin-bottom: 12px">
        <el-input
          v-model="formData.content.link!.url"
          :placeholder="t('momentForm.linkUrlPlaceholder')"
          style="flex: 1"
        />
        <el-button type="primary" :loading="fetchingLink" @click="handleParseLink">
          {{ fetchingLink ? t('momentForm.parsing') : t('momentForm.parse') }}
        </el-button>
      </div>
      <el-input
        v-model="formData.content.link!.title"
        :placeholder="t('momentForm.linkTitlePlaceholder')"
        style="margin-bottom: 12px"
      />
      <div style="display: flex; align-items: center; gap: 8px">
        <el-input
          v-model="formData.content.link!.favicon"
          :placeholder="t('momentForm.faviconLabel')"
          style="flex: 1"
        />
        <div class="favicon-preview">
          <img
            v-if="formData.content.link!.favicon"
            :src="formData.content.link!.favicon"
            :alt="t('momentForm.iconLabel')"
          />
          <span v-else>{{ t('momentForm.iconLabel') }}</span>
        </div>
      </div>
    </div>
  </el-dialog>

  <!-- 图片Dialog -->
  <el-dialog
    v-model="imageDialogVisible"
    :title="t('momentForm.imageDialogTitle')"
    width="90%"
    style="max-width: 400px"
  >
    <div class="image-form">
      <div style="display: flex; gap: 8px; margin-bottom: 16px">
        <el-input
          v-model="imageUrlInput"
          :placeholder="t('momentForm.imageUrlPlaceholder')"
          @keyup.enter="addImageUrl"
          style="flex: 1"
        />
        <el-button type="primary" @click="addImageUrl" :disabled="!imageUrlInput.trim()">
          {{ t('momentForm.add') }}
        </el-button>
        <el-button type="primary" @click="handleImageUpload">
          {{ t('momentForm.upload') }}
        </el-button>
      </div>

      <div v-if="imageItems.length" class="image-url-list">
        <div v-for="(item, index) in imageItems" :key="item.id" class="url-item">
          <el-input :value="item.url" readonly style="flex: 1" />
          <el-button type="danger" size="small" @click="removeImage(index)">
            {{ t('momentForm.delete') }}
          </el-button>
        </div>
      </div>
    </div>
  </el-dialog>

  <!-- 音乐Dialog -->
  <el-dialog
    v-model="musicDialogVisible"
    :title="t('momentForm.musicDialogTitle')"
    width="90%"
    style="max-width: 400px"
  >
    <div class="music-form">
      <div style="display: flex; gap: 8px; margin-bottom: 12px">
        <el-select
          v-model="formData.content.music!.server"
          :placeholder="t('momentForm.musicPlatformPlaceholder')"
          style="flex: 1"
        >
          <el-option :label="t('momentForm.musicServerNetease')" value="netease" />
          <el-option :label="t('momentForm.musicServerTencent')" value="tencent" />
        </el-select>
        <el-button
          v-if="formData.content.music!.server === 'netease'"
          type="primary"
          @click="musicSearchDialogVisible = true"
        >
          {{ t('momentForm.search') }}
        </el-button>
      </div>
      <el-select
        v-model="formData.content.music!.type"
        :placeholder="t('momentForm.musicTypePlaceholder')"
        style="width: 100%; margin-bottom: 12px"
      >
        <el-option :label="t('momentForm.musicTypeSong')" value="song" />
        <el-option :label="t('momentForm.musicTypePlaylist')" value="playlist" />
        <el-option :label="t('momentForm.musicTypeArtist')" value="artist" />
        <el-option :label="t('momentForm.musicTypeAlbum')" value="album" />
      </el-select>
      <div style="display: flex; gap: 8px; margin-bottom: 12px">
        <el-input
          v-model="formData.content.music!.id"
          :placeholder="t('momentForm.musicIdPlaceholder')"
          style="flex: 1"
        />
        <el-button type="primary" :loading="fetchingMusic" @click="handleParseMusic">
          {{ fetchingMusic ? t('momentForm.parsing') : t('momentForm.parse') }}
        </el-button>
      </div>

      <!-- 音乐信息预览 -->
      <div v-if="musicInfo" class="music-info-preview">
        <img
          v-if="musicInfo.pic"
          :src="musicInfo.pic"
          :alt="t('momentForm.musicCoverAlt')"
          class="music-preview-cover"
        />
        <div class="music-preview-info">
          <div class="music-preview-title">
            {{ musicInfo.title }}
            <el-tag size="small" style="margin-left: 8px">
              {{
                {
                  netease: t('momentForm.serverNetease'),
                  tencent: t('momentForm.serverTencent'),
                }[musicInfo.server]
              }}
              ·
              {{
                {
                  song: t('momentForm.musicTypeSong'),
                  album: t('momentForm.musicTypeAlbum'),
                  artist: t('momentForm.musicTypeArtist'),
                  playlist: t('momentForm.musicTypePlaylist'),
                }[musicInfo.type]
              }}
            </el-tag>
          </div>
          <div class="music-preview-artist">{{ musicInfo.artist }}</div>
        </div>
        <el-button size="small" text @click="removeContent('music')">
          <el-icon>
            <Close />
          </el-icon>
        </el-button>
      </div>
    </div>
  </el-dialog>

  <!-- 音乐搜索Dialog -->
  <el-dialog
    v-model="musicSearchDialogVisible"
    :title="t('momentForm.musicSearchTitle')"
    width="90%"
    style="max-width: 500px"
  >
    <div class="music-search-form">
      <div style="display: flex; gap: 8px; margin-bottom: 16px">
        <el-input
          v-model="musicSearchKeyword"
          :placeholder="t('momentForm.musicSearchPlaceholder')"
          @keyup.enter="handleSearchMusic"
          style="flex: 1"
        />
        <el-button type="primary" :loading="searchingMusic" @click="handleSearchMusic">
          {{ searchingMusic ? t('momentForm.searching') : t('momentForm.search') }}
        </el-button>
      </div>

      <!-- 搜索结果列表 -->
      <div v-if="musicSearchResults.length" class="music-search-results">
        <div
          v-for="(item, index) in musicSearchResults"
          :key="index"
          class="music-search-item"
          @click="selectMusic(item)"
        >
          <img
            v-if="item.pic"
            :src="item.pic"
            :alt="t('momentForm.coverAlt')"
            class="search-item-cover"
          />
          <div class="search-item-info">
            <div class="search-item-title">{{ item.title }}</div>
            <div class="search-item-artist">{{ item.author }}</div>
          </div>
          <el-button size="small" type="primary" text>{{ t('momentForm.select') }}</el-button>
        </div>
      </div>

      <!-- 无结果提示 -->
      <div v-else-if="hasSearched && !searchingMusic" class="music-search-empty">
        {{ t('momentForm.musicSearchEmpty') }}
      </div>
    </div>
  </el-dialog>

  <!-- 视频Dialog -->
  <el-dialog
    v-model="videoDialogVisible"
    :title="t('momentForm.videoDialogTitle')"
    width="90%"
    style="max-width: 400px"
  >
    <div class="video-form">
      <div style="display: flex; gap: 8px">
        <!-- 未添加视频时：显示输入框和解析/上传按钮 -->
        <template v-if="!videoItem">
          <el-input
            v-model="videoUrlInput"
            :placeholder="t('momentForm.videoUrlPlaceholder')"
            @keyup.enter="addVideoUrl"
            style="flex: 1"
          />
          <el-button
            type="primary"
            @click="addVideoUrl"
            :disabled="!videoUrlInput.trim()"
            :loading="fetchingVideo"
          >
            {{ fetchingVideo ? t('momentForm.parsing') : t('momentForm.parse') }}
          </el-button>
          <el-button type="primary" @click="handleVideoUpload">
            {{ t('momentForm.upload') }}
          </el-button>
        </template>

        <!-- 已添加视频时：显示只读输入框和删除按钮 -->
        <template v-else>
          <el-input
            :value="
              videoItem.platform && videoItem.video_id
                ? getVideoIframeSrc(videoItem.platform, videoItem.video_id)
                : videoItem.url
            "
            readonly
            style="flex: 1"
          />
          <el-button type="danger" @click="removeVideo">{{ t('momentForm.delete') }}</el-button>
        </template>
      </div>
    </div>
  </el-dialog>

  <!-- 音频Dialog -->
  <el-dialog
    v-model="audioDialogVisible"
    :title="t('momentForm.audioDialogTitle')"
    width="90%"
    style="max-width: 400px"
  >
    <div class="audio-form">
      <div style="display: flex; gap: 8px">
        <!-- 未添加音频时：显示输入框和上传按钮 -->
        <template v-if="!audioItem">
          <el-input
            v-model="audioUrlInput"
            :placeholder="t('momentForm.audioUrlPlaceholder')"
            @keyup.enter="addAudioUrl"
            style="flex: 1"
          />
          <el-button type="primary" @click="addAudioUrl" :disabled="!audioUrlInput.trim()">
            {{ t('momentForm.add') }}
          </el-button>
          <el-button type="primary" @click="handleAudioUpload">
            {{ t('momentForm.upload') }}
          </el-button>
        </template>

        <!-- 已添加音频时：显示只读输入框和删除按钮 -->
        <template v-else>
          <el-input :value="audioItem.url" readonly style="flex: 1" />
          <el-button type="danger" @click="removeAudio">{{ t('momentForm.delete') }}</el-button>
        </template>
      </div>
    </div>
  </el-dialog>

  <!-- 标签Dialog -->
  <el-dialog
    v-model="tagDialogVisible"
    :title="t('momentForm.tagsLabel')"
    width="90%"
    style="max-width: 400px"
  >
    <div class="tags-form">
      <el-input
        v-model="formData.content.tags"
        :placeholder="t('momentForm.tagPlaceholder')"
        maxlength="20"
        show-word-limit
      />
      <div style="margin-top: 12px; font-size: 12px; color: var(--el-text-color-secondary)">
        {{ t('momentForm.tagHint') }}
      </div>
    </div>
  </el-dialog>

  <!-- 位置Dialog -->
  <el-dialog
    v-model="locationDialogVisible"
    :title="t('momentForm.locationLabel')"
    width="90%"
    style="max-width: 400px"
  >
    <div class="location-form">
      <el-input
        v-model="formData.content.location"
        :placeholder="t('momentForm.locationPlaceholder')"
        maxlength="100"
        show-word-limit
      />
      <div style="margin-top: 12px; font-size: 12px; color: var(--el-text-color-secondary)">
        {{ t('momentForm.locationHint') }}
      </div>
    </div>
  </el-dialog>

  <!-- 时间Dialog -->
  <el-dialog
    v-model="timeDialogVisible"
    :title="t('momentForm.publishTimeLabel')"
    width="90%"
    style="max-width: 400px"
  >
    <div class="time-form">
      <el-date-picker
        v-model="publishTime"
        type="datetime"
        :placeholder="t('momentForm.publishTimePlaceholder')"
        format="YYYY-MM-DD HH:mm"
        style="width: 100%"
      />
      <div style="margin-top: 12px; font-size: 12px; color: var(--el-text-color-secondary)">
        {{ t('momentForm.publishTimeHint') }}
      </div>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue';
import { ElMessage } from 'element-plus';
import {
  Location,
  Link,
  Picture,
  Headset,
  VideoPlay,
  PriceTag,
  Close,
  Timer,
  Microphone,
} from '@element-plus/icons-vue';
import type { CreateMomentRequest, UpdateMomentRequest, Moment } from '@/types/moment';
import { createMoment, updateMoment } from '@/api/moment';
import { fetchLinkInfo, parseVideo } from '@/api/tools';
import { uploadFile } from '@/api/file';
import { getSettingGroup } from '@/api/sysconfig';
import { formatForBackend, parseBackendDate } from '@/utils/date';
import { getTimezone } from '@/utils/timezone';
import { t } from '@/utils/i18n';
import dayjs from 'dayjs';
const props = defineProps<{
  modelValue: boolean;
  editMoment?: Moment | null;
}>();

const emit = defineEmits(['update:modelValue', 'success']);

// 基础状态
const visible = computed({
  get: () => props.modelValue,
  set: val => emit('update:modelValue', val),
});
const isEdit = computed(() => !!props.editMoment);
const dialogTitle = computed(() =>
  isEdit.value ? t('momentForm.editTitle') : t('momentForm.createTitle')
);
const submitLoading = ref(false);
const fetchingLink = ref(false);
const fetchingVideo = ref(false);

// Dialog 显示状态
const linkDialogVisible = ref(false);
const imageDialogVisible = ref(false);
const musicDialogVisible = ref(false);
const videoDialogVisible = ref(false);
const audioDialogVisible = ref(false);
const tagDialogVisible = ref(false);
const locationDialogVisible = ref(false);
const timeDialogVisible = ref(false);

// 其他状态
const imageUrlInput = ref('');
const videoUrlInput = ref('');
const audioUrlInput = ref('');

// 音乐信息
interface MusicInfo {
  title: string;
  artist: string;
  pic: string;
  type: 'song' | 'album' | 'artist' | 'playlist'; // 音乐类型
  server: 'netease' | 'tencent'; // 平台
}
const musicInfo = ref<MusicInfo | null>(null);
const fetchingMusic = ref(false);

// 音乐搜索相关
interface MusicSearchItem {
  title: string;
  author: string;
  url: string;
  pic: string;
  lrc: string;
}
const musicSearchDialogVisible = ref(false);
const musicSearchKeyword = ref('');
const musicSearchResults = ref<MusicSearchItem[]>([]);
const searchingMusic = ref(false);
const hasSearched = ref(false);
const metingApiUrl = ref('https://meting.flec.top/api');

// 图片数据项
interface ImageItem {
  id: string;
  type: 'file' | 'url';
  file?: File;
  url: string;
}
const imageItems = ref<ImageItem[]>([]);

// 视频数据项
interface VideoItem {
  type: 'file' | 'url';
  file?: File;
  url: string;
  platform?: string; // 视频平台
  video_id?: string; // 视频ID
}
const videoItem = ref<VideoItem | null>(null);

// 音频数据项
interface AudioItem {
  type: 'file' | 'url';
  file?: File;
  url: string;
}
const audioItem = ref<AudioItem | null>(null);

// 表单数据
const formData = reactive<CreateMomentRequest>({
  content: {
    text: '',
    tags: '',
    images: [],
    video: { url: '', platform: '', video_id: '' },
    audio: { url: '' },
    music: { server: 'netease', type: 'song', id: '' },
    link: { url: '', title: '', favicon: '' },
    location: '',
  },
  is_publish: true,
});
const publishTime = ref<Date | null>(null);

// 计算属性
const otherContentPreviews = computed(() => {
  const previews = [];
  if (formData.content.link?.url) {
    previews.push({
      type: 'link',
      favicon: formData.content.link.favicon || null,
      title: formData.content.link.title || formData.content.link.url,
      url: formData.content.link.url,
    });
  }
  if (formData.content.music?.id) {
    const MUSIC_LABELS = {
      type: {
        song: t('momentForm.musicTypeSong'),
        album: t('momentForm.musicTypeAlbum'),
        artist: t('momentForm.musicTypeArtist'),
        playlist: t('momentForm.musicTypePlaylist'),
      },
      server: {
        netease: t('momentForm.serverNetease'),
        tencent: t('momentForm.serverTencent'),
      },
    };

    const music = formData.content.music;
    const info = musicInfo.value;
    const typeLabel = info?.type ? MUSIC_LABELS.type[info.type] : music.type;
    const serverLabel = info?.server ? MUSIC_LABELS.server[info.server] : music.server;

    previews.push({
      type: 'music',
      title: info?.title || t('momentForm.unknownSong'),
      artist: info?.artist || `${music.server} - ${music.type}`,
      cover: info?.pic || '',
      musicType: info ? `${serverLabel} · ${typeLabel}` : `${music.server} - ${music.type}`,
    });
  }
  if (videoItem.value) {
    const { platform, video_id, url, file } = videoItem.value;
    previews.push({
      type: 'video',
      url: platform && video_id ? getVideoIframeSrc(platform, video_id) : url,
      isLocal: !platform,
      text: file?.name || t('momentForm.video'),
    });
  }
  if (audioItem.value) {
    const { url, file } = audioItem.value;
    previews.push({
      type: 'audio',
      url,
      text: file?.name || t('momentForm.audio'),
    });
  }
  return previews;
});

// 工具方法
const formatTime = (time: string | Date | null | undefined) => {
  if (!time) return '';
  const target = dayjs(time).tz(getTimezone());
  if (!target.isValid()) return '';
  const now = dayjs().tz(getTimezone());
  const hm = target.format('HH:mm');
  return target.isSame(now, 'day')
    ? t('momentForm.today', { time: hm })
    : target.format('M-D HH:mm');
};

const resetForm = () => {
  // 清理所有 Blob URLs
  imageItems.value.forEach(cleanupBlobUrl);
  imageItems.value = [];
  cleanupVideoBlob();
  videoItem.value = null;
  cleanupAudioBlob();
  audioItem.value = null;

  Object.assign(formData, {
    content: {
      text: '',
      tags: '',
      images: [],
      video: { url: '', platform: '', video_id: '' },
      audio: { url: '' },
      music: { server: 'netease', type: 'song', id: '' },
      link: { url: '', title: '', favicon: '' },
      location: '',
    },
    is_publish: true,
  });
  publishTime.value = null;
  imageUrlInput.value = '';
  videoUrlInput.value = '';
  audioUrlInput.value = '';
  musicInfo.value = null;

  // 重置音乐搜索状态
  musicSearchDialogVisible.value = false;
  musicSearchKeyword.value = '';
  musicSearchResults.value = [];
  hasSearched.value = false;

  // 关闭所有dialog
  linkDialogVisible.value = false;
  imageDialogVisible.value = false;
  musicDialogVisible.value = false;
  videoDialogVisible.value = false;
  audioDialogVisible.value = false;
  tagDialogVisible.value = false;
  locationDialogVisible.value = false;
  timeDialogVisible.value = false;
};

// 链接解析函数
const handleParseLink = async () => {
  if (!formData.content.link?.url?.trim()) {
    ElMessage.warning(t('momentForm.linkUrlRequired'));
    return;
  }

  fetchingLink.value = true;
  try {
    const result = await fetchLinkInfo({
      url: formData.content.link.url.trim(),
    });
    if (formData.content.link) {
      formData.content.link.title = result.title || '';
      formData.content.link.favicon = result.favicon || '';
    }
  } catch (_error) {
    ElMessage.error(t('momentForm.linkParseFailed'));
  } finally {
    fetchingLink.value = false;
  }
};

// 音乐解析函数
const handleParseMusic = async () => {
  if (
    !formData.content.music?.server ||
    !formData.content.music?.type ||
    !formData.content.music?.id
  ) {
    ElMessage.warning(t('momentForm.musicFieldsRequired'));
    return;
  }

  fetchingMusic.value = true;
  try {
    const { server, type, id } = formData.content.music;
    const apiUrl = `${metingApiUrl.value}?server=${server}&type=${type}&id=${id}`;

    const response = await fetch(apiUrl);
    const data = await response.json();

    if (data && data.length > 0) {
      const info = data[0];
      musicInfo.value = {
        title: info.name || info.title || t('momentForm.unknownSong'),
        artist: info.artist || info.author || t('momentForm.unknownArtist'),
        pic: info.pic || info.cover || '',
        type: type as 'song' | 'album' | 'artist' | 'playlist',
        server: server as 'netease' | 'tencent',
      };
    } else {
      throw new Error('未获取到音乐信息');
    }
  } catch (_error) {
    ElMessage.error(t('momentForm.musicParseFailed'));
    musicInfo.value = null;
  } finally {
    fetchingMusic.value = false;
  }
};

/**
 * 从URL中提取音乐ID
 * @param url - 音乐URL
 * @returns 音乐ID
 */
const extractMusicIdFromUrl = (url: string): string => {
  // 匹配 id=数字 或 id=数字& 的模式
  const match = url.match(/[?&]id=(\d+)/);
  return match?.[1] ?? '';
};

/**
 * 搜索网易云音乐
 */
const handleSearchMusic = async () => {
  const keyword = musicSearchKeyword.value.trim();
  if (!keyword) {
    ElMessage.warning(t('momentForm.keywordRequired'));
    return;
  }

  searchingMusic.value = true;
  hasSearched.value = true;

  try {
    const apiUrl = `${metingApiUrl.value}?server=netease&type=search&id=${encodeURIComponent(keyword)}`;
    const response = await fetch(apiUrl);
    const data = await response.json();
    musicSearchResults.value = Array.isArray(data) ? data : [];
  } catch {
    ElMessage.error(t('momentForm.searchFailed'));
    musicSearchResults.value = [];
  } finally {
    searchingMusic.value = false;
  }
};

/**
 * 选择搜索结果中的音乐
 * @param item - 搜索到的音乐项
 */
const selectMusic = (item: MusicSearchItem) => {
  const musicId = extractMusicIdFromUrl(item.url);
  if (!musicId) {
    ElMessage.error(t('momentForm.musicIdUnavailable'));
    return;
  }

  // 回填到音乐Dialog
  formData.content.music!.id = musicId;
  formData.content.music!.server = 'netease';
  formData.content.music!.type = 'song';

  // 更新音乐信息预览
  musicInfo.value = {
    title: item.title,
    artist: item.author,
    pic: item.pic,
    type: 'song',
    server: 'netease',
  };

  // 关闭搜索Dialog
  musicSearchDialogVisible.value = false;

  // 清空搜索状态
  musicSearchKeyword.value = '';
  musicSearchResults.value = [];
  hasSearched.value = false;
};

// 本地上传图片
const handleImageUpload = () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.multiple = true;
  input.onchange = e => {
    const files = (e.target as HTMLInputElement).files;
    if (!files) return;

    Array.from(files).forEach(file => {
      imageItems.value.push({
        id: `${Date.now()}-${Math.random()}`,
        type: 'file',
        file,
        url: URL.createObjectURL(file),
      });
    });
  };
  input.click();
};

// 添加网络图片
const addImageUrl = () => {
  const url = imageUrlInput.value.trim();
  if (!url) return;

  imageItems.value.push({
    id: `${Date.now()}-${Math.random()}`,
    type: 'url',
    url,
  });
  imageUrlInput.value = '';
};

// 视频平台配置
const VIDEO_PLATFORMS = {
  bilibili: {
    name: t('momentForm.videoBilibili'),
    getIframeSrc: (id: string) => `//player.bilibili.com/player.html?isOutside=true&bvid=${id}&p=1`,
  },
  youtube: {
    name: 'YouTube',
    getIframeSrc: (id: string) => `//www.youtube.com/embed/${id}`,
  },
} as const;

const getVideoIframeSrc = (platform: string, videoId: string) =>
  VIDEO_PLATFORMS[platform as keyof typeof VIDEO_PLATFORMS]?.getIframeSrc(videoId) || '';

// 清理旧的视频Blob URL
const cleanupVideoBlob = () => {
  if (videoItem.value?.type === 'file' && videoItem.value.url.startsWith('blob:')) {
    URL.revokeObjectURL(videoItem.value.url);
  }
};

// 本地上传视频
const handleVideoUpload = () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'video/*';
  input.onchange = e => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;

    cleanupVideoBlob();
    videoItem.value = {
      type: 'file',
      file,
      url: URL.createObjectURL(file),
    };
  };
  input.click();
};

// 添加网络视频
const addVideoUrl = async () => {
  const url = videoUrlInput.value.trim();
  if (!url) return;

  fetchingVideo.value = true;
  try {
    const result = await parseVideo({ url });
    cleanupVideoBlob();

    videoItem.value = {
      type: 'url',
      url,
      platform: result.platform,
      video_id: result.video_id,
    };
    videoUrlInput.value = '';
  } catch (_error) {
    ElMessage.error(t('momentForm.videoParseFailed'));
  } finally {
    fetchingVideo.value = false;
  }
};

// 删除视频
const removeVideo = () => {
  cleanupVideoBlob();
  videoItem.value = null;
};

// 清理旧的音频Blob URL
const cleanupAudioBlob = () => {
  if (audioItem.value?.type === 'file' && audioItem.value.url.startsWith('blob:')) {
    URL.revokeObjectURL(audioItem.value.url);
  }
};

// 本地上传音频
const handleAudioUpload = () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'audio/*';
  input.onchange = e => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;

    cleanupAudioBlob();
    audioItem.value = {
      type: 'file',
      file,
      url: URL.createObjectURL(file),
    };
  };
  input.click();
};

// 添加网络音频
const addAudioUrl = () => {
  const url = audioUrlInput.value.trim();
  if (!url) return;

  cleanupAudioBlob();
  audioItem.value = {
    type: 'url',
    url,
  };
  audioUrlInput.value = '';
};

// 删除音频
const removeAudio = () => {
  cleanupAudioBlob();
  audioItem.value = null;
};

// 清理 Blob URL
const cleanupBlobUrl = (item: ImageItem) => {
  if (item.type === 'file' && item.url.startsWith('blob:')) {
    URL.revokeObjectURL(item.url);
  }
};

// 删除图片（Dialog和预览区域共用）
const removeImage = (index: number) => {
  const item = imageItems.value[index];
  if (!item) return;
  cleanupBlobUrl(item);
  imageItems.value.splice(index, 1);
};

const handleImageError = (e: Event) => {
  const target = e.target as HTMLImageElement;
  const parent = target.parentElement!;
  target.style.display = 'none';
  parent.style.display = 'flex';
  parent.style.alignItems = 'center';
  parent.style.justifyContent = 'center';
  parent.innerHTML = `<span style="color: var(--el-text-color-placeholder); font-size: 12px;">${t('momentForm.loadFailed')}</span>`;
};

// 移除内容
const removeContent = (type: string) => {
  const removeMap = {
    link: () => {
      formData.content.link = { url: '', title: '', favicon: '' };
    },
    images: () => {
      formData.content.images = [];
    },
    music: () => {
      formData.content.music = { server: 'netease', type: 'song', id: '' };
      musicInfo.value = null;
    },
    video: () => {
      removeVideo();
    },
    audio: () => {
      removeAudio();
    },
  };
  removeMap[type as keyof typeof removeMap]?.();
};

// 监听器
watch(
  () => props.editMoment,
  async moment => {
    resetForm();

    // 获取 Meting-API 配置
    try {
      const blogSettings = await getSettingGroup('blog');
      const apiUrl = blogSettings['blog.meting_api'] || '';
      if (apiUrl) metingApiUrl.value = apiUrl;
    } catch {
      // 使用默认值
    }

    if (moment) {
      Object.assign(formData.content, moment.content);
      formData.is_publish = moment.is_publish;
      publishTime.value = parseBackendDate(moment.publish_time);

      // 加载已有图片（编辑时）
      if (moment.content.images?.length) {
        imageItems.value = moment.content.images.map(url => ({
          id: `${Date.now()}-${Math.random()}`,
          type: 'url' as const,
          url: url,
        }));
      }

      // 加载已有视频（编辑时）
      if (moment.content.video?.url) {
        videoItem.value = {
          type: 'url' as const,
          url: moment.content.video.url,
          platform: moment.content.video.platform,
          video_id: moment.content.video.video_id,
        };
      }

      // 加载已有音频（编辑时）
      if (moment.content.audio?.url) {
        audioItem.value = {
          type: 'url' as const,
          url: moment.content.audio.url,
        };
      }
    }
  },
  { immediate: true }
);

// 上传图片（本地文件上传，网络图片直接使用）
const uploadImages = async (): Promise<string[]> => {
  const uploadPromises = imageItems.value.map(async item => {
    if (item.type === 'file' && item.file) {
      const result = await uploadFile(item.file, 'moment_image');
      return result.file_url;
    }
    return item.url;
  });

  return Promise.all(uploadPromises);
};

// 上传视频（本地文件上传，网络视频直接使用）
const uploadVideo = async (): Promise<string | null> => {
  if (!videoItem.value) return null;

  if (videoItem.value.type === 'file' && videoItem.value.file) {
    const result = await uploadFile(videoItem.value.file, 'moment_video');
    return result.file_url;
  }

  return videoItem.value.url;
};

// 上传音频（本地文件上传，网络音频直接使用）
const uploadAudio = async (): Promise<string | null> => {
  if (!audioItem.value) return null;

  if (audioItem.value.type === 'file' && audioItem.value.file) {
    const result = await uploadFile(audioItem.value.file, 'moment_audio');
    return result.file_url;
  }

  return audioItem.value.url;
};

// 提交表单
const handleCancel = () => {
  visible.value = false;
  resetForm();
};

const handleSubmit = async () => {
  submitLoading.value = true;
  try {
    // 上传图片
    const uploadedImages = imageItems.value.length ? await uploadImages() : [];

    // 上传视频
    const uploadedVideo = await uploadVideo();

    // 上传音频
    const uploadedAudio = await uploadAudio();

    // 清理数据，只传递有值的字段
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const content: any = {};
    if (formData.content.text?.trim()) content.text = formData.content.text.trim();
    if (formData.content.tags?.trim()) content.tags = formData.content.tags.trim();
    if (uploadedImages.length) content.images = uploadedImages;
    if (formData.content.location?.trim()) content.location = formData.content.location.trim();

    // 复杂对象只在有主要字段时才添加
    if (uploadedVideo?.trim()) {
      content.video = { url: uploadedVideo.trim() };
      // 如果是网络视频且已解析出平台和ID，一并发送
      if (videoItem.value?.platform && videoItem.value?.video_id) {
        content.video.platform = videoItem.value.platform;
        content.video.video_id = videoItem.value.video_id;
      }
    }
    if (uploadedAudio?.trim()) {
      content.audio = { url: uploadedAudio.trim() };
    }
    if (formData.content.music?.id?.trim()) {
      content.music = {
        server: formData.content.music.server,
        type: formData.content.music.type,
        id: formData.content.music.id.trim(),
      };
    }
    if (formData.content.link?.url?.trim()) {
      content.link = { url: formData.content.link.url.trim() };
      if (formData.content.link.title?.trim())
        content.link.title = formData.content.link.title.trim();
      if (formData.content.link.favicon?.trim())
        content.link.favicon = formData.content.link.favicon.trim();
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const saveData: any = { content, is_publish: formData.is_publish };
    // 如果没有设置发布时间，使用当前时间
    saveData.publish_time = formatForBackend(publishTime.value || new Date());

    if (isEdit.value && props.editMoment) {
      await updateMoment(props.editMoment.id, saveData as UpdateMomentRequest);
    } else {
      await createMoment(saveData as CreateMomentRequest);
    }

    visible.value = false;
    resetForm();
    emit('success');
  } catch (error) {
    if (error instanceof Error) ElMessage.error(error.message);
  } finally {
    submitLoading.value = false;
  }
};
</script>

<style scoped lang="scss">
.moment-editor {
  .toolbar {
    display: flex;
    gap: 12px;
    padding: 16px 0;
    border-bottom: 1px solid var(--el-border-color-lighter);
    margin-bottom: 16px;
  }

  .content-area {
    margin-bottom: 16px;

    :deep(.el-textarea__inner) {
      border: none;
      box-shadow: none;
      resize: none;
      padding: 0;
      font-size: 16px;
      line-height: 1.6;

      &:focus {
        outline: none;
      }
    }
  }

  // 图片预览区域样式
  .images-preview {
    margin-bottom: 16px;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;

    .image-item {
      position: relative;
      width: 100px;
      height: 100px;
      border-radius: 4px;
      overflow: hidden;
      border: 1px solid var(--el-border-color-light);

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .el-button {
        position: absolute;
        top: 4px;
        right: 4px;
        width: 20px;
        height: 20px;
        background-color: rgba(0, 0, 0, 0.7);
        color: white;
      }
    }
  }

  // 其他内容预览区域样式
  .content-preview {
    margin-bottom: 16px;
    padding: 12px;
    background-color: var(--el-fill-color-light);
    border-radius: 8px;

    > div {
      display: flex;
      align-items: center;
      gap: 12px;

      .content-icon {
        display: flex;
        align-items: center;
        justify-content: center;

        .favicon-icon {
          width: 50px;
          height: 50px;
          object-fit: contain;
          border-radius: 2px;
        }

        .music-cover {
          width: 50px;
          height: 50px;
          object-fit: cover;
          border-radius: 4px;
        }

        .music-cover-placeholder,
        .video-icon-placeholder,
        .audio-cover-placeholder {
          width: 50px;
          height: 50px;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: var(--el-border-color-light);
          border-radius: 4px;
          font-size: 24px;
          color: var(--el-text-color-secondary);
        }
      }

      .content-info {
        flex: 1;

        .preview-title {
          font-weight: 500;
          margin-bottom: 4px;
          display: flex;
          align-items: center;
        }

        .preview-url,
        .preview-artist {
          font-size: 12px;
          color: var(--el-text-color-secondary);
        }
      }

      // 视频预览容器
      .video-preview-container {
        flex: 1;
        position: relative;
        width: 100%;
        padding-bottom: 56.25%; // 16:9 宽高比
        border-radius: 8px;
        overflow: hidden;
        background-color: #000;

        .video-iframe {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          border: none;
          border-radius: 8px;
        }
      }
    }

    // 视频预览项特殊样式
    .video-preview {
      flex-direction: column;
      align-items: stretch;

      .video-preview-container {
        margin-bottom: 8px;
      }

      // 本地视频预览容器
      .video-local-preview-container {
        margin-bottom: 8px;
        border-radius: 8px;
        overflow: hidden;
        background-color: #000;

        .video-local {
          width: 100%;
          height: auto;
          display: block;
        }
      }

      .el-button {
        align-self: flex-end;
      }
    }

    // 音频预览项样式
    .audio-preview {
      .audio-player {
        width: 100%;
        height: 40px;
      }
    }
  }

  .bottom-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 16px;
    border-top: 1px solid var(--el-border-color-lighter);

    .el-button {
      justify-content: center;
      margin-left: 0;
    }

    .el-button.active {
      color: var(--el-color-primary);
    }

    .publish-status {
      display: flex;
      align-items: center;
    }

    // 移动端适配：两行两列布局
    @media screen and (max-width: 600px) {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;

      .publish-status {
        justify-content: center;
      }
    }
  }
}

.el-button.active {
  background-color: var(--el-color-primary);
  color: white;
  border-color: var(--el-color-primary);
}

// Dialog内容样式
.link-form,
.image-form,
.music-form,
.video-form,
.audio-form,
.tags-form,
.location-form,
.time-form {
  .favicon-preview {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--el-border-color-light);
    border-radius: 6px;
    background-color: var(--el-fill-color-lighter);
    flex-shrink: 0;

    img {
      width: 100%;
      height: auto;
      object-fit: contain;
      border-radius: 2px;
    }

    span {
      font-size: 10px;
      color: var(--el-text-color-placeholder);
      text-align: center;
    }
  }

  .el-button {
    margin-left: 0;
  }
}

.location-form,
.time-form {
  padding: 8px 0;
}

.music-form {
  .music-info-preview {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    background-color: var(--el-fill-color-light);
    border-radius: 8px;

    .music-preview-cover {
      width: 60px;
      height: 60px;
      object-fit: cover;
      border-radius: 4px;
    }

    .music-preview-info {
      flex: 1;

      .music-preview-title {
        font-weight: 500;
        margin-bottom: 4px;
        display: flex;
        align-items: center;
      }

      .music-preview-artist {
        font-size: 12px;
        color: var(--el-text-color-secondary);
      }
    }
  }
}

// 音乐搜索样式
.music-search-form {
  .music-search-results {
    max-height: 400px;
    overflow-y: auto;

    .music-search-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
      border-radius: 8px;
      cursor: pointer;
      transition: background-color 0.2s;

      &:hover {
        background-color: var(--el-fill-color-light);
      }

      .search-item-cover {
        width: 50px;
        height: 50px;
        object-fit: cover;
        border-radius: 4px;
        flex-shrink: 0;
      }

      .search-item-info {
        flex: 1;
        min-width: 0;

        .search-item-title {
          font-weight: 500;
          font-size: 14px;
          margin-bottom: 4px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .search-item-artist {
          font-size: 12px;
          color: var(--el-text-color-secondary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      }
    }
  }

  .music-search-empty {
    text-align: center;
    padding: 40px 20px;
    color: var(--el-text-color-secondary);
    font-size: 14px;
  }
}

.image-form {
  .image-url-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 12px;

    .url-item {
      display: flex;
      gap: 8px;
      align-items: center;
    }
  }
}
</style>
