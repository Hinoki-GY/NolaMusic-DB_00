from rest_framework.routers import DefaultRouter

from .views import (
    AlbumLinkViewSet,
    AlbumViewSet,
    ClassificationViewSet,
    InstrumentViewSet,
    PlayerAlbumViewSet,
    PlayerClassificationViewSet,
    PlayerInstrumentViewSet,
    PlayerViewSet,
)


router = DefaultRouter()
router.register(r"players", PlayerViewSet, basename="player")
router.register(r"albums", AlbumViewSet, basename="album")
router.register(r"instruments", InstrumentViewSet, basename="instrument")
router.register(r"classifications", ClassificationViewSet, basename="classification")
router.register(r"player-albums", PlayerAlbumViewSet, basename="player-album")
router.register(r"player-instruments", PlayerInstrumentViewSet, basename="player-instrument")
router.register(r"player-classifications", PlayerClassificationViewSet, basename="player-classification")
router.register(r"album-links", AlbumLinkViewSet, basename="album-link")

urlpatterns = router.urls
