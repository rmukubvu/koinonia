import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Alert,
  Share,
  Dimensions,
  BackHandler,
} from 'react-native';
// YouTube player removed for web compatibility
// import YoutubePlayer from 'react-native-youtube-iframe';
import { StackScreenProps } from '@react-navigation/stack';
import { Video } from '@/utils/videoModels';
import { COLORS, SPACING, TYPOGRAPHY } from '@/utils/constants';
import { ErrorBoundary } from '@/components';

type VideoPlayerScreenProps = StackScreenProps<any, 'VideoPlayer'> & {
  route: {
    params: {
      video: Video;
      relatedVideos?: Video[];
    };
  };
};

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export const VideoPlayerScreen: React.FC<VideoPlayerScreenProps> = ({
  navigation,
  route,
}) => {
  const { video, relatedVideos = [] } = route.params;
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const playerRef = useRef<any>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Handle back button for Android
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (fullscreen) {
        setFullscreen(false);
        return true;
      }
      return false;
    });

    return () => backHandler.remove();
  }, [fullscreen]);

  // Auto-hide controls
  useEffect(() => {
    if (showControls && playing) {
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }

    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [showControls, playing]);

  const onStateChange = useCallback((state: string) => {
    if (state === 'ended') {
      setPlaying(false);
      setShowControls(true);
    } else if (state === 'playing') {
      setPlaying(true);
    } else if (state === 'paused') {
      setPlaying(false);
      setShowControls(true);
    }
  }, []);

  const onProgress = useCallback((data: { currentTime: number; duration: number }) => {
    setCurrentTime(data.currentTime);
    setDuration(data.duration);
  }, []);

  const onError = useCallback((error: string) => {
    console.error('YouTube Player Error:', error);
    setError('Failed to load video. Please check your internet connection and try again.');
  }, []);

  const togglePlayPause = useCallback(async () => {
    try {
      if (playing) {
        await playerRef.current?.pauseVideo();
      } else {
        await playerRef.current?.playVideo();
      }
    } catch (error) {
      console.error('Error toggling play/pause:', error);
    }
  }, [playing]);

  const seekTo = useCallback(async (seconds: number) => {
    try {
      await playerRef.current?.seekTo(seconds, true);
    } catch (error) {
      console.error('Error seeking:', error);
    }
  }, []);

  const toggleFullscreen = useCallback(() => {
    setFullscreen(!fullscreen);
  }, [fullscreen]);

  const handleShare = useCallback(async () => {
    try {
      const url = `https://www.youtube.com/watch?v=${video.youtubeId}`;
      await Share.share({
        message: `Check out this video: ${video.title}\n${url}`,
        url,
        title: video.title,
      });
    } catch (error) {
      console.error('Error sharing video:', error);
      Alert.alert('Error', 'Failed to share video');
    }
  }, [video]);

  const handleRelatedVideoPress = useCallback((relatedVideo: Video) => {
    navigation.replace('VideoPlayer', {
      video: relatedVideo,
      relatedVideos,
    });
  }, [navigation, relatedVideos]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleControls = () => {
    setShowControls(!showControls);
  };

  const renderControls = () => {
    if (!showControls) return null;

    return (
      <View style={styles.controlsOverlay}>
        <View style={styles.topControls}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.controlIcon}>←</Text>
          </TouchableOpacity>
          
          <View style={styles.titleContainer}>
            <Text style={styles.videoTitle} numberOfLines={1}>
              {video.title}
            </Text>
            <Text style={styles.channelTitle}>{video.channelTitle}</Text>
          </View>

          <TouchableOpacity
            style={styles.controlButton}
            onPress={handleShare}
          >
            <Text style={styles.controlIcon}>↗</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.centerControls}>
          <TouchableOpacity
            style={styles.playPauseButton}
            onPress={togglePlayPause}
          >
            <Text style={styles.playPauseIcon}>
              {playing ? '⏸️' : '▶️'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomControls}>
          <Text style={styles.timeText}>
            {formatTime(currentTime)} / {formatTime(duration)}
          </Text>
          
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` },
                ]}
              />
            </View>
          </View>

          <TouchableOpacity
            style={styles.controlButton}
            onPress={toggleFullscreen}
          >
            <Text style={styles.controlIcon}>
              {fullscreen ? '⤢' : '⤡'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderRelatedVideos = () => {
    if (fullscreen || relatedVideos.length === 0) return null;

    return (
      <View style={styles.relatedVideos}>
        <Text style={styles.relatedTitle}>Related Videos</Text>
        {relatedVideos.slice(0, 3).map((relatedVideo) => (
          <TouchableOpacity
            key={relatedVideo.id}
            style={styles.relatedVideoItem}
            onPress={() => handleRelatedVideoPress(relatedVideo)}
          >
            <View style={styles.relatedThumbnail}>
              <Text style={styles.relatedPlayIcon}>▶️</Text>
            </View>
            <View style={styles.relatedVideoInfo}>
              <Text style={styles.relatedVideoTitle} numberOfLines={2}>
                {relatedVideo.title}
              </Text>
              <Text style={styles.relatedVideoChannel}>
                {relatedVideo.channelTitle}
              </Text>
              <Text style={styles.relatedVideoMeta}>
                {relatedVideo.duration} • {relatedVideo.viewCount.toLocaleString()} views
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const renderError = () => (
    <View style={styles.errorContainer}>
      <Text style={styles.errorIcon}>⚠️</Text>
      <Text style={styles.errorTitle}>Video Unavailable</Text>
      <Text style={styles.errorMessage}>{error}</Text>
      <TouchableOpacity
        style={styles.retryButton}
        onPress={() => {
          setError(null);
          playerRef.current?.reload();
        }}
      >
        <Text style={styles.retryButtonText}>Try Again</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <ErrorBoundary>
      <View style={[styles.container, fullscreen && styles.fullscreenContainer]}>
        <StatusBar
          hidden={fullscreen}
          backgroundColor={COLORS.background}
          barStyle="dark-content"
        />
        
        <TouchableOpacity
          style={styles.playerContainer}
          activeOpacity={1}
          onPress={toggleControls}
        >
          {error ? (
            renderError()
          ) : (
            <View style={styles.videoPlaceholder}>
              <Text style={styles.placeholderText}>Video Player</Text>
              <Text style={styles.placeholderSubtext}>
                YouTube integration will be added for mobile platforms
              </Text>
            </View>
          )}
          
          {renderControls()}
        </TouchableOpacity>

        {!fullscreen && !error && (
          <View style={styles.videoInfo}>
            <Text style={styles.videoInfoTitle}>{video.title}</Text>
            <Text style={styles.videoInfoMeta}>
              {video.viewCount.toLocaleString()} views • {video.publishedAt.toLocaleDateString()}
            </Text>
            <Text style={styles.videoDescription} numberOfLines={3}>
              {video.description}
            </Text>
          </View>
        )}

        {renderRelatedVideos()}
      </View>
    </ErrorBoundary>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  fullscreenContainer: {
    backgroundColor: COLORS.text,
  },
  playerContainer: {
    position: 'relative',
    backgroundColor: COLORS.text,
  },
  webView: {
    backgroundColor: COLORS.text,
  },
  controlsOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'space-between',
  },
  topControls: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  titleContainer: {
    flex: 1,
    marginHorizontal: SPACING.md,
  },
  videoTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.background,
    fontSize: 16,
  },
  channelTitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.surface,
    marginTop: 2,
  },
  centerControls: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  playPauseButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playPauseIcon: {
    fontSize: 24,
  },
  bottomControls: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  timeText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.background,
    minWidth: 80,
  },
  progressContainer: {
    flex: 1,
    marginHorizontal: SPACING.md,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },
  controlButton: {
    padding: SPACING.sm,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  controlIcon: {
    fontSize: 18,
    color: COLORS.background,
  },
  videoInfo: {
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  videoInfoTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  videoInfoMeta: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  videoDescription: {
    ...TYPOGRAPHY.body,
    color: COLORS.textPrimary,
    lineHeight: 20,
  },
  relatedVideos: {
    flex: 1,
    padding: SPACING.md,
  },
  relatedTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  relatedVideoItem: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
    padding: SPACING.sm,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
  },
  relatedThumbnail: {
    width: 120,
    height: 68,
    backgroundColor: COLORS.border,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  relatedPlayIcon: {
    fontSize: 20,
  },
  relatedVideoInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  relatedVideoTitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textPrimary,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  relatedVideoChannel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  relatedVideoMeta: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
    backgroundColor: COLORS.text,
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  errorTitle: {
    ...TYPOGRAPHY.h2,
    color: COLORS.background,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  errorMessage: {
    ...TYPOGRAPHY.body,
    color: COLORS.surface,
    textAlign: 'center',
    marginBottom: SPACING.lg,
    lineHeight: 22,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: 8,
  },
  retryButtonText: {
    ...TYPOGRAPHY.body,
    color: COLORS.background,
    fontWeight: '600',
  },
  videoPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.border,
    borderRadius: 8,
  },
  placeholderText: {
    ...TYPOGRAPHY.h2,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  placeholderSubtext: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: SPACING.lg,
  },
});
