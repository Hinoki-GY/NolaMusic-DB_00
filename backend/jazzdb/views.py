from django.db.models import Prefetch
from rest_framework import filters
from rest_framework.exceptions import ValidationError
from rest_framework import viewsets

from .models import (
    Album,
    AlbumLink,
    Classification,
    Instrument,
    Player,
    PlayerAlbum,
    PlayerClassification,
    PlayerInstrument,
)
from .serializers import (
    AlbumLinkSerializer,
    AlbumSerializer,
    ClassificationSerializer,
    InstrumentSerializer,
    PlayerAlbumSerializer,
    PlayerClassificationSerializer,
    PlayerInstrumentSerializer,
    PlayerSerializer,
)


class PlayerViewSet(viewsets.ModelViewSet):
    serializer_class = PlayerSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ["name_en", "description"]

    def get_queryset(self):
        queryset = Player.objects.all().prefetch_related(
            "instruments",
            "classifications",
            Prefetch("player_albums", queryset=PlayerAlbum.objects.select_related("album")),
        )

        name = self.request.query_params.get("name")
        inst_id = self.request.query_params.get("instrument_id")
        class_type = self.request.query_params.get("category_type")
        class_value = self.request.query_params.get("category_value")

        if name:
            queryset = queryset.filter(name_en__icontains=name)
        if inst_id:
            queryset = queryset.filter(instruments__inst_id=inst_id)
        if class_type:
            queryset = queryset.filter(classifications__category_type__iexact=class_type)
        if class_value:
            queryset = queryset.filter(classifications__category_value__iexact=class_value)

        return queryset.distinct()


class AlbumViewSet(viewsets.ModelViewSet):
    serializer_class = AlbumSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ["title", "label", "description"]

    def get_queryset(self):
        queryset = Album.objects.all().prefetch_related(
            "album_links",
            Prefetch("player_albums", queryset=PlayerAlbum.objects.select_related("player")),
        )

        year = self.request.query_params.get("recording_year")
        label = self.request.query_params.get("label")
        player_id = self.request.query_params.get("player_id")

        if year:
            queryset = queryset.filter(recording_year=year)
        if label:
            queryset = queryset.filter(label__icontains=label)
        if player_id:
            queryset = queryset.filter(players__player_id=player_id)

        return queryset.distinct()


class InstrumentViewSet(viewsets.ModelViewSet):
    queryset = Instrument.objects.all()
    serializer_class = InstrumentSerializer


class ClassificationViewSet(viewsets.ModelViewSet):
    queryset = Classification.objects.all()
    serializer_class = ClassificationSerializer


class PlayerAlbumViewSet(viewsets.ModelViewSet):
    queryset = PlayerAlbum.objects.select_related("player", "album").all()
    serializer_class = PlayerAlbumSerializer


class PlayerInstrumentViewSet(viewsets.ModelViewSet):
    queryset = PlayerInstrument.objects.select_related("player", "instrument").all()
    serializer_class = PlayerInstrumentSerializer


class PlayerClassificationViewSet(viewsets.ModelViewSet):
    queryset = PlayerClassification.objects.select_related("player", "classification").all()
    serializer_class = PlayerClassificationSerializer


class AlbumLinkViewSet(viewsets.ModelViewSet):
    queryset = AlbumLink.objects.select_related("album").all()
    serializer_class = AlbumLinkSerializer

    def perform_create(self, serializer):
        if "album_id_fk" not in self.request.data:
            raise ValidationError({"album_id_fk": "This field is required."})
        serializer.save()
