IMAGE = temboplus/dashboard-ui
TAG ?= latest
PORT ?= 3000

.PHONY: deploy build run stop clean

deploy:
	docker build --platform linux/amd64 -t "$(IMAGE):$(TAG)" .
	docker push $(IMAGE):$(TAG)

build:
	docker build -t "$(IMAGE):$(TAG)" .

run:
	docker run -d --name temboplus-dashboard -p $(PORT):3000 --env-file .env $(IMAGE):$(TAG)

stop:
	docker stop temboplus-dashboard && docker rm temboplus-dashboard

clean:
	docker rmi $(IMAGE):$(TAG)
