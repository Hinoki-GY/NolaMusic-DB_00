from rest_framework import serializers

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


class InstrumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Instrument
        fields = ["inst_id", "inst_name"]


class ClassificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Classification
        fields = ["class_id", "category_type", "category_value"]


class AlbumLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = AlbumLink
        fields = ["link_id", "label", "url", "album"]
        read_only_fields = ["link_id", "album"]


class PlayerAlbumSerializer(serializers.ModelSerializer):
    player_name = serializers.CharField(source="player.name_en", read_only=True)
    album_title = serializers.CharField(source="album.title", read_only=True)

    class Meta:
        model = PlayerAlbum
        fields = ["id", "player", "album", "role", "player_name", "album_title"]


class AlbumSerializer(serializers.ModelSerializer):
    album_links = AlbumLinkSerializer(many=True, required=False)
    players = PlayerAlbumSerializer(source="player_albums", many=True, read_only=True)

    class Meta:
        model = Album
        fields = [
            "album_id",
            "title",
            "recording_year",
            "label",
            "description",
            "album_links",
            "players",
        ]

    def create(self, validated_data):
        links_data = validated_data.pop("album_links", [])
        album = Album.objects.create(**validated_data)
        for link in links_data:
            AlbumLink.objects.create(album=album, **link)
        return album

    def update(self, instance, validated_data):
        links_data = validated_data.pop("album_links", None)
        for field, value in validated_data.items():
            setattr(instance, field, value)
        instance.save()

        if links_data is not None:
            instance.album_links.all().delete()
            for link in links_data:
                AlbumLink.objects.create(album=instance, **link)

        return instance


class PlayerInstrumentSerializer(serializers.ModelSerializer):
    instrument_name = serializers.CharField(source="instrument.inst_name", read_only=True)

    class Meta:
        model = PlayerInstrument
        fields = ["id", "player", "instrument", "instrument_name"]


class PlayerClassificationSerializer(serializers.ModelSerializer):
    category_type = serializers.CharField(source="classification.category_type", read_only=True)
    category_value = serializers.CharField(source="classification.category_value", read_only=True)

    class Meta:
        model = PlayerClassification
        fields = ["id", "player", "classification", "category_type", "category_value"]


class PlayerSerializer(serializers.ModelSerializer):
    instruments = InstrumentSerializer(many=True, read_only=True)
    classifications = ClassificationSerializer(many=True, read_only=True)
    albums = PlayerAlbumSerializer(source="player_albums", many=True, read_only=True)

    class Meta:
        model = Player
        fields = [
            "player_id",
            "name_en",
            "birth_year",
            "death_year",
            "birth_state_country",
            "description",
            "instruments",
            "classifications",
            "albums",
        ]
