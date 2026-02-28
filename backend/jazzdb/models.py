from django.db import models


class Player(models.Model):
    player_id = models.BigAutoField(primary_key=True)
    name_en = models.CharField(max_length=255)
    birth_year = models.IntegerField(null=True, blank=True)
    death_year = models.IntegerField(null=True, blank=True)
    birth_state_country = models.CharField(max_length=255, null=True, blank=True)
    description = models.TextField(null=True, blank=True)

    instruments = models.ManyToManyField(
        "Instrument",
        through="PlayerInstrument",
        related_name="players",
    )
    classifications = models.ManyToManyField(
        "Classification",
        through="PlayerClassification",
        related_name="players",
    )
    albums = models.ManyToManyField(
        "Album",
        through="PlayerAlbum",
        related_name="players",
    )

    class Meta:
        ordering = ["name_en"]

    def __str__(self):
        return self.name_en


class Album(models.Model):
    album_id = models.BigAutoField(primary_key=True)
    title = models.CharField(max_length=255)
    recording_year = models.IntegerField(null=True, blank=True)
    label = models.CharField(max_length=100, null=True, blank=True)
    description = models.TextField(null=True, blank=True)

    class Meta:
        ordering = ["title"]

    def __str__(self):
        return self.title


class Instrument(models.Model):
    inst_id = models.BigAutoField(primary_key=True)
    inst_name = models.CharField(max_length=100, unique=True)

    class Meta:
        ordering = ["inst_name"]

    def __str__(self):
        return self.inst_name


class Classification(models.Model):
    class_id = models.BigAutoField(primary_key=True)
    category_type = models.CharField(max_length=50)
    category_value = models.CharField(max_length=100)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["category_type", "category_value"],
                name="uniq_classification_type_value",
            )
        ]
        ordering = ["category_type", "category_value"]

    def __str__(self):
        return f"{self.category_type}: {self.category_value}"


class AlbumLink(models.Model):
    link_id = models.BigAutoField(primary_key=True)
    album = models.ForeignKey(
        Album,
        on_delete=models.CASCADE,
        related_name="album_links",
        db_column="album_id_fk",
    )
    label = models.CharField(max_length=50)
    url = models.URLField(max_length=1024)

    class Meta:
        ordering = ["label"]

    def __str__(self):
        return f"{self.label} ({self.album.title})"


class PlayerAlbum(models.Model):
    id = models.BigAutoField(primary_key=True)
    player = models.ForeignKey(
        Player,
        on_delete=models.CASCADE,
        related_name="player_albums",
        db_column="player_id_fk",
    )
    album = models.ForeignKey(
        Album,
        on_delete=models.CASCADE,
        related_name="player_albums",
        db_column="album_id_fk",
    )
    role = models.CharField(max_length=100, null=True, blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["player", "album", "role"],
                name="uniq_player_album_role",
            )
        ]

    def __str__(self):
        return f"{self.player.name_en} - {self.album.title}"


class PlayerInstrument(models.Model):
    id = models.BigAutoField(primary_key=True)
    player = models.ForeignKey(
        Player,
        on_delete=models.CASCADE,
        related_name="player_instruments",
        db_column="player_id_fk",
    )
    instrument = models.ForeignKey(
        Instrument,
        on_delete=models.CASCADE,
        related_name="player_instruments",
        db_column="inst_id_fk",
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["player", "instrument"],
                name="uniq_player_instrument",
            )
        ]

    def __str__(self):
        return f"{self.player.name_en} - {self.instrument.inst_name}"


class PlayerClassification(models.Model):
    id = models.BigAutoField(primary_key=True)
    player = models.ForeignKey(
        Player,
        on_delete=models.CASCADE,
        related_name="player_classifications",
        db_column="player_id_fk",
    )
    classification = models.ForeignKey(
        Classification,
        on_delete=models.CASCADE,
        related_name="player_classifications",
        db_column="class_id_fk",
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["player", "classification"],
                name="uniq_player_classification",
            )
        ]

    def __str__(self):
        return f"{self.player.name_en} - {self.classification}"
