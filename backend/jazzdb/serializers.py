from django.db import transaction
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
    album_id_fk = serializers.PrimaryKeyRelatedField(
        source="album",
        queryset=Album.objects.all(),
        write_only=True,
        required=True,
    )
    album = serializers.IntegerField(source="album_id", read_only=True)

    class Meta:
        model = AlbumLink
        fields = ["link_id", "label", "url", "album", "album_id_fk"]
        read_only_fields = ["link_id", "album"]


class PlayerAlbumSerializer(serializers.ModelSerializer):
    player_name = serializers.CharField(source="player.name_en", read_only=True)
    album_title = serializers.CharField(source="album.title", read_only=True)

    class Meta:
        model = PlayerAlbum
        fields = ["id", "player", "album", "role", "player_name", "album_title"]


class AlbumLinkNestedSerializer(serializers.Serializer):
    label = serializers.CharField(max_length=50)
    url = serializers.URLField(max_length=1024)


class PlayerAlbumNestedSerializer(serializers.Serializer):
    player = serializers.PrimaryKeyRelatedField(queryset=Player.objects.all())
    role = serializers.CharField(max_length=100, allow_blank=True, allow_null=True, required=False)


class AlbumSerializer(serializers.ModelSerializer):
    album_links = AlbumLinkNestedSerializer(many=True, required=False)
    player_albums = PlayerAlbumNestedSerializer(many=True, required=False, write_only=True)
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
            "player_albums",
            "players",
        ]

    def create(self, validated_data):
        links_data = validated_data.pop("album_links", [])
        player_links_data = validated_data.pop("player_albums", [])

        with transaction.atomic():
            album = Album.objects.create(**validated_data)

            if links_data:
                AlbumLink.objects.bulk_create(
                    [AlbumLink(album=album, **link) for link in links_data]
                )

            if player_links_data:
                PlayerAlbum.objects.bulk_create(
                    [
                        PlayerAlbum(
                            album=album,
                            player=player_link["player"],
                            role=player_link.get("role"),
                        )
                        for player_link in player_links_data
                    ]
                )

        return album

    def update(self, instance, validated_data):
        links_data = validated_data.pop("album_links", None)
        player_links_data = validated_data.pop("player_albums", None)

        for field, value in validated_data.items():
            setattr(instance, field, value)

        with transaction.atomic():
            instance.save()

            if links_data is not None:
                instance.album_links.all().delete()
                if links_data:
                    AlbumLink.objects.bulk_create(
                        [AlbumLink(album=instance, **link) for link in links_data]
                    )

            if player_links_data is not None:
                instance.player_albums.all().delete()
                if player_links_data:
                    PlayerAlbum.objects.bulk_create(
                        [
                            PlayerAlbum(
                                album=instance,
                                player=player_link["player"],
                                role=player_link.get("role"),
                            )
                            for player_link in player_links_data
                        ]
                    )

        return instance


class PlayerInstrumentSerializer(serializers.ModelSerializer):
    instrument_name = serializers.CharField(source="instrument.inst_name", read_only=True)

    class Meta:
        model = PlayerInstrument
        fields = ["id", "player", "instrument", "instrument_name"]


class PlayerInstrumentNestedSerializer(serializers.Serializer):
    instrument = serializers.PrimaryKeyRelatedField(queryset=Instrument.objects.all())


class PlayerClassificationNestedSerializer(serializers.Serializer):
    classification = serializers.PrimaryKeyRelatedField(queryset=Classification.objects.all())


class PlayerClassificationSerializer(serializers.ModelSerializer):
    category_type = serializers.CharField(source="classification.category_type", read_only=True)
    category_value = serializers.CharField(source="classification.category_value", read_only=True)

    class Meta:
        model = PlayerClassification
        fields = ["id", "player", "classification", "category_type", "category_value"]


class PlayerSerializer(serializers.ModelSerializer):
    player_instruments = PlayerInstrumentNestedSerializer(many=True, required=False, write_only=True)
    player_classifications = PlayerClassificationNestedSerializer(
        many=True,
        required=False,
        write_only=True,
    )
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
            "player_instruments",
            "player_classifications",
            "instruments",
            "classifications",
            "albums",
        ]

    def create(self, validated_data):
        instruments_data = validated_data.pop("player_instruments", [])
        classifications_data = validated_data.pop("player_classifications", [])

        with transaction.atomic():
            player = Player.objects.create(**validated_data)

            if instruments_data:
                PlayerInstrument.objects.bulk_create(
                    [
                        PlayerInstrument(player=player, instrument=item["instrument"])
                        for item in instruments_data
                    ]
                )

            if classifications_data:
                PlayerClassification.objects.bulk_create(
                    [
                        PlayerClassification(player=player, classification=item["classification"])
                        for item in classifications_data
                    ]
                )

        return player

    def update(self, instance, validated_data):
        instruments_data = validated_data.pop("player_instruments", None)
        classifications_data = validated_data.pop("player_classifications", None)

        for field, value in validated_data.items():
            setattr(instance, field, value)

        with transaction.atomic():
            instance.save()

            if instruments_data is not None:
                instance.player_instruments.all().delete()
                if instruments_data:
                    PlayerInstrument.objects.bulk_create(
                        [
                            PlayerInstrument(player=instance, instrument=item["instrument"])
                            for item in instruments_data
                        ]
                    )

            if classifications_data is not None:
                instance.player_classifications.all().delete()
                if classifications_data:
                    PlayerClassification.objects.bulk_create(
                        [
                            PlayerClassification(
                                player=instance,
                                classification=item["classification"],
                            )
                            for item in classifications_data
                        ]
                    )

        return instance
